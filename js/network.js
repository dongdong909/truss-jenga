/**
 * Turn-Based Dual-Mode Multiplayer Engine v6 for Truss Jenga
 * - Online Transport: Mobile-Proof WSS MQTT Cloud Relay (works across 4G/5G, iOS Safari, Android, Campus Wi-Fi!)
 *   with automatic dual-broker failover (EMQX + HiveMQ), auto-retry JOIN, and sleep/wake SYNC_REQ.
 * - Offline Transport: Pass & Play local shared-screen mode.
 * - Supports 4 / 6 / 8 / 8+Checked Custom Levels / Single stage playlists, Disaster Cards, and Collapse Replay.
 */
window.GameSession = (() => {
  'use strict';

  const TOPIC_PREFIX = 'truss-jenga-2026/';
  const BROKERS = [
    { name: 'EMQX', url: 'wss://broker.emqx.io:8084/mqtt' },
    { name: 'HiveMQ', url: 'wss://broker.hivemq.com:8884/mqtt' }
  ];
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const AVATARS = ['👷', '🧑‍🔧', '👩‍🔬', '🦺', '🏗️'];
  const BOT_NAMES = ['牛頓 AI', '歐拉 AI', '零力神眼 Bot', '靜定大師 Bot'];

  let mode = 'online';
  let role = 'host';
  let roomCode = '';
  let myId = '';
  let connStatus = 'idle'; // 'idle' | 'connecting' | 'online' | 'error'
  let activeBrokerName = '';

  let clients = [];        // active mqtt.Client instances
  let activeClient = null; // chosen connected broker client
  let joinRetryTimer = null;
  let fallbackTimer = null;
  let joinTimeoutTimer = null;

  let state = createInitialState();
  let listeners = [];
  let statusCallback = null;
  let botTimer = null;
  let eventSeq = 0;

  function createInitialState() {
    return {
      phase: 'HOME',
      mode: 'online',
      roomCode: '',
      settings: {
        preset: 'beginner4', // 'beginner4' | 'junior6' | 'master8' | 'master8_custom' | 'single'
        selectedStageId: 'stage-1-warren',
        checkedCustomIds: [],
        disastersEnabled: true,
        turnSeconds: 30
      },
      playlist: [],
      roundIndex: 0,
      players: [],
      turnIdx: 0,
      turnDirection: 1,
      turnDeadline: 0,
      removedIds: [],
      safePullCount: 0,
      loadOverrides: {},
      turnHistory: [],
      aimedMemberId: null,
      lastEvent: null,
      pendingConfession: null,
      confessions: []
    };
  }

  function genCode() {
    let s = '';
    for (let i = 0; i < 4; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }

  function genClientId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function getMeta() { return { mode, role, roomCode, myId, connStatus, activeBrokerName }; }
  function notify() { listeners.forEach((fn) => fn(state, getMeta())); }
  function setStatus(msg, isError = false) { if (statusCallback) statusCallback(msg, isError); }
  function clearBotTimer() { if (botTimer) { clearTimeout(botTimer); botTimer = null; } }

  function topicHost(code) { return `${TOPIC_PREFIX}${code}/host`; }
  function topicState(code) { return `${TOPIC_PREFIX}${code}/state`; }

  function publishMsg(client, topic, obj) {
    if (!client || !client.connected) return false;
    try {
      client.publish(topic, JSON.stringify(obj), { qos: 0, retain: false });
      return true;
    } catch (e) {
      console.warn('MQTT publish error:', e);
      return false;
    }
  }

  function broadcastState() {
    if (mode !== 'online' || role !== 'host' || !activeClient) return;
    publishMsg(activeClient, topicState(roomCode), { type: 'STATE', state });
  }

  function cleanupNet() {
    clearBotTimer();
    if (joinRetryTimer) { clearInterval(joinRetryTimer); joinRetryTimer = null; }
    if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
    if (joinTimeoutTimer) { clearTimeout(joinTimeoutTimer); joinTimeoutTimer = null; }
    clients.forEach((c) => { try { c.end(true); } catch (_) {} });
    clients = [];
    activeClient = null;
    connStatus = 'idle';
    activeBrokerName = '';
  }

  function makePlayer(id, name, isHost = false, isBot = false, idx = 0) {
    return {
      id,
      name: (name || '工程師').trim().slice(0, 10),
      avatar: AVATARS[idx % AVATARS.length],
      isHost,
      isBot,
      connected: true,
      score: 0,
      zeroForceStreak: 0,
      pullsSafe: 0,
      pullsZero: 0,
      collapses: 0,
      scannerLeft: 1,
      skipLeft: 1
    };
  }

  function getCurrentLevel() {
    if (state.playlist && state.playlist[state.roundIndex]) return state.playlist[state.roundIndex];
    return window.TrussLevels.LEVELS[state.roundIndex] || window.TrussLevels.LEVELS[0];
  }

  function getActivePlayer() { return state.players[state.turnIdx] || null; }

  function isMyTurn() {
    const active = getActivePlayer();
    if (!active) return false;
    if (state.mode === 'local') return !active.isBot;
    return active.id === myId;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function resolvePlaylist() {
    const builtIn = window.TrussLevels.LEVELS;
    const customs = window.TrussLevels.loadCustomLevels();
    const s = state.settings;

    const easyPool = builtIn.filter((l) => l.tier === 'easy');
    const medPool = builtIn.filter((l) => l.tier === 'medium');
    const hardPool = builtIn.filter((l) => l.tier === 'hard');

    if (s.preset === 'junior6') {
      // 6 關初階工程師：難度平均（2 簡單 + 2 中等 + 2 困難），關卡隨機抽題與洗牌！
      const picked = [
        ...shuffle(easyPool).slice(0, 2),
        ...shuffle(medPool).slice(0, 2),
        ...shuffle(hardPool).slice(0, 2)
      ];
      return shuffle(picked);
    }

    if (s.preset === 'master8' || s.preset === 'master8_custom') {
      // 8 關力學大師：難關多（5 困難 + 2 中等 + 1 簡單），隨機抽題與洗牌！
      const picked = shuffle([
        ...shuffle(hardPool).slice(0, 5),
        ...shuffle(medPool).slice(0, 2),
        ...shuffle(easyPool).slice(0, 1)
      ]);
      if (s.preset === 'master8_custom') {
        const checked = new Set(s.checkedCustomIds || []);
        return [...picked, ...customs.filter((c) => checked.has(c.id))];
      }
      return picked;
    }

    if (s.preset === 'single') {
      const all = [...builtIn, ...customs];
      return [all.find((l) => l.id === s.selectedStageId) || builtIn[0]];
    }

    // Default 'beginner4' — 4 關小試身手：固定 4 關經典簡單關卡！
    return easyPool.slice(0, 4);
  }

  // ===================== NAVIGATION =====================
  function openEditor() {
    cleanupNet();
    state = createInitialState();
    state.phase = 'EDITOR';
    notify();
  }

  function openFbdPractice() {
    cleanupNet();
    state = createInitialState();
    state.phase = 'FBD_PRACTICE';
    notify();
  }

  function quickPlayCustomLevel(customLevel) {
    cleanupNet();
    mode = 'local';
    role = 'host';
    roomCode = 'LOCAL';

    state = createInitialState();
    state.mode = 'local';
    state.roomCode = 'LOCAL';
    state.settings.preset = 'single';
    state.settings.selectedStageId = customLevel.id;
    state.players = [
      makePlayer('local-0', '創作者', true, false, 0),
      makePlayer('local-1', '測試員', false, false, 1)
    ];
    myId = state.players[0].id;
    state.playlist = [customLevel];
    state.confessions = [];
    beginRound(0);
  }

  // ===================== ONLINE HOST (WSS MQTT RELAY) =====================
  function createOnlineRoom(hostName) {
    cleanupNet();
    mode = 'online';
    role = 'host';
    roomCode = genCode();
    myId = genClientId('host');
    connStatus = 'connecting';

    state = createInitialState();
    state.mode = 'online';
    state.roomCode = roomCode;
    state.phase = 'LOBBY';
    state.players = [makePlayer(myId, hostName || '攤主', true, false, 0)];
    notify();

    if (typeof window.mqtt === 'undefined') {
      connStatus = 'error';
      setStatus('無法載入連線模組（請確認網路暢通），或改用離線同機模式！', true);
      notify();
      return;
    }

    setStatus('正在建立雲端房間...');
    connectHostBroker(0);
  }

  function connectHostBroker(brokerIdx) {
    if (role !== 'host' || mode !== 'online') return;
    if (brokerIdx >= BROKERS.length) {
      connStatus = 'error';
      setStatus('雲端連線失敗，請檢查網路或改用「離線同機輪流模式」！', true);
      notify();
      return;
    }

    const broker = BROKERS[brokerIdx];
    let settled = false;

    const client = window.mqtt.connect(broker.url, {
      clientId: genClientId('tj-h'),
      clean: true,
      connectTimeout: 5000,
      reconnectPeriod: 2500,
      keepalive: 25
    });
    clients.push(client);

    fallbackTimer = setTimeout(() => {
      if (!settled) {
        try { client.end(true); } catch (_) {}
        connectHostBroker(brokerIdx + 1);
      }
    }, 5200);

    client.on('connect', () => {
      if (settled) {
        // Reconnected after brief drop -> re-subscribe & push latest state
        client.subscribe(topicHost(roomCode));
        broadcastState();
        connStatus = 'online';
        notify();
        return;
      }
      settled = true;
      clearTimeout(fallbackTimer);
      activeClient = client;
      activeBrokerName = broker.name;
      connStatus = 'online';

      client.subscribe(topicHost(roomCode), (err) => {
        if (!err) {
          setStatus(`房間 ${roomCode} 已上線（${broker.name} 雲端同步），手機 4G/5G 皆可加入！`);
          broadcastState();
          notify();
        }
      });
    });

    client.on('message', (_topic, payloadBuf) => {
      if (client !== activeClient) return;
      try {
        const msg = JSON.parse(payloadBuf.toString());
        handleGuestMessage(msg);
      } catch (e) {
        console.warn('Bad guest payload:', e);
      }
    });

    client.on('offline', () => {
      if (client === activeClient) { connStatus = 'connecting'; notify(); }
    });

    client.on('error', () => {
      if (!settled) {
        settled = true;
        clearTimeout(fallbackTimer);
        try { client.end(true); } catch (_) {}
        connectHostBroker(brokerIdx + 1);
      }
    });
  }

  function handleGuestMessage(msg) {
    if (!msg || typeof msg !== 'object' || !msg.senderId) return;
    const pid = msg.senderId;

    if (msg.type === 'SYNC_REQ') {
      broadcastState();
      return;
    }

    if (msg.type === 'JOIN') {
      const existing = state.players.find((p) => p.id === pid);
      if (existing) {
        existing.connected = true;
        if (msg.name) existing.name = String(msg.name).trim().slice(0, 10) || existing.name;
      } else {
        if (state.phase !== 'LOBBY') {
          publishMsg(activeClient, topicState(roomCode), { type: 'ERROR', targetId: pid, message: '遊戲已開始！請等下一局加入。' });
          return;
        }
        if (state.players.length >= 5) {
          publishMsg(activeClient, topicState(roomCode), { type: 'ERROR', targetId: pid, message: '房間已滿（上限 5 人）！' });
          return;
        }
        state.players.push(makePlayer(pid, msg.name || `工程師${state.players.length + 1}`, false, false, state.players.length));
        if (window.SoundFX) window.SoundFX.click();
      }
      broadcastState();
      notify();
      return;
    }

    if (msg.type === 'AIM') handleAim(pid, msg.memberId);
    else if (msg.type === 'PULL') handlePull(pid, msg.memberId);
    else if (msg.type === 'USE_SKIP') handleUseSkip(pid);
    else if (msg.type === 'USE_SCANNER') handleUseScanner(pid);
    else if (msg.type === 'SUBMIT_CONFESSION') handleSubmitConfession(pid, msg.apologyText, msg.signatureDataUrl);
  }

  // ===================== ONLINE GUEST (DUAL-BROKER AUTO-DISCOVERY) =====================
  function joinOnlineRoom(codeInput, playerName) {
    cleanupNet();
    const cleanCode = (codeInput || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (cleanCode.length !== 4) { setStatus('請輸入完整的 4 碼房號！', true); return; }
    if (typeof window.mqtt === 'undefined') { setStatus('目前離線無法連線，請確認網路或改用同機模式。', true); return; }

    mode = 'online';
    role = 'guest';
    roomCode = cleanCode;
    myId = genClientId('guest');
    connStatus = 'connecting';
    const cleanName = (playerName || '挑戰者').trim().slice(0, 10) || '挑戰者';

    setStatus(`正在連線至房間 ${cleanCode}...`);
    notify();

    let joined = false;

    const tryBroker = (broker) => {
      const client = window.mqtt.connect(broker.url, {
        clientId: genClientId('tj-g'),
        clean: true,
        connectTimeout: 5500,
        reconnectPeriod: 2500,
        keepalive: 25
      });
      clients.push(client);

      client.on('connect', () => {
        client.subscribe(topicState(cleanCode), (err) => {
          if (err) return;
          if (joined && client === activeClient) {
            publishMsg(client, topicHost(cleanCode), { type: 'SYNC_REQ', senderId: myId });
            connStatus = 'online';
            notify();
          } else if (!joined) {
            publishMsg(client, topicHost(cleanCode), { type: 'JOIN', senderId: myId, name: cleanName });
          }
        });
      });

      client.on('message', (_topic, payloadBuf) => {
        try {
          const msg = JSON.parse(payloadBuf.toString());
          if (msg.type === 'ERROR' && (!msg.targetId || msg.targetId === myId)) {
            setStatus(msg.message, true);
            cleanupNet();
            notify();
            return;
          }
          if (msg.type === 'STATE' && msg.state) {
            if (!joined) {
              joined = true;
              activeClient = client;
              activeBrokerName = broker.name;
              connStatus = 'online';
              if (joinRetryTimer) { clearInterval(joinRetryTimer); joinRetryTimer = null; }
              if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
              if (joinTimeoutTimer) { clearTimeout(joinTimeoutTimer); joinTimeoutTimer = null; }
              // Close any secondary discovery client
              clients.forEach((c) => { if (c !== activeClient) { try { c.end(true); } catch (_) {} } });
              clients = [activeClient];
              setStatus(`✅ 已成功加入房間 ${cleanCode}！`);
            }
            if (client === activeClient) {
              state = msg.state;
              notify();
            }
          }
        } catch (e) {
          console.warn('Bad state payload:', e);
        }
      });

      client.on('offline', () => {
        if (client === activeClient) { connStatus = 'connecting'; notify(); }
      });
    };

    // Connect primary broker immediately
    tryBroker(BROKERS[0]);

    // If not joined after 3s, also probe secondary broker in parallel!
    fallbackTimer = setTimeout(() => {
      if (!joined && BROKERS[1]) tryBroker(BROKERS[1]);
    }, 3000);

    // Retry sending JOIN every 1.4s until Host responds with STATE
    joinRetryTimer = setInterval(() => {
      if (joined) return;
      clients.forEach((c) => {
        if (c.connected) publishMsg(c, topicHost(cleanCode), { type: 'JOIN', senderId: myId, name: cleanName });
      });
    }, 1400);

    // Give clear feedback if room doesn't answer after 12s
    joinTimeoutTimer = setTimeout(() => {
      if (!joined) {
        connStatus = 'error';
        setStatus(`找不到房間 ${cleanCode}（請確認房主已在線上大廳且房號正確）！`, true);
        cleanupNet();
        notify();
      }
    }, 12000);
  }

  function requestSync() {
    if (mode === 'online' && activeClient && activeClient.connected) {
      if (role === 'host') broadcastState();
      else publishMsg(activeClient, topicHost(roomCode), { type: 'SYNC_REQ', senderId: myId });
    }
  }

  // ===================== LOCAL PASS & PLAY =====================
  function startLocalLobby(playerNames) {
    cleanupNet();
    mode = 'local';
    role = 'host';
    roomCode = 'LOCAL';

    const names = (playerNames && playerNames.length >= 2) ? playerNames.slice(0, 5) : ['攤主', '玩家 2', '玩家 3', '玩家 4'];
    state = createInitialState();
    state.mode = 'local';
    state.roomCode = 'LOCAL';
    state.phase = 'LOBBY';
    state.players = names.map((n, i) => makePlayer(`local-${i}`, n, i === 0, false, i));
    myId = state.players[0].id;
    notify();
  }

  function updateLocalPlayers(names) {
    if (mode !== 'local') return;
    state.players = names.slice(0, 5).map((n, i) => makePlayer(`local-${i}`, n || `玩家 ${i + 1}`, i === 0, false, i));
    myId = state.players[0].id;
    notify();
  }

  function updateSettings(patch) {
    if (role !== 'host' || state.phase !== 'LOBBY') return;
    state.settings = { ...state.settings, ...patch };
    broadcastState();
    notify();
  }

  function addBot() {
    if (role !== 'host' || state.phase !== 'LOBBY' || state.players.length >= 5) return;
    const botIdx = state.players.filter((p) => p.isBot).length;
    state.players.push(makePlayer(`bot-${Date.now()}-${botIdx}`, BOT_NAMES[botIdx % BOT_NAMES.length], false, true, state.players.length));
    window.SoundFX.click();
    broadcastState();
    notify();
  }

  function removePlayer(pid) {
    if (role !== 'host' || state.phase !== 'LOBBY') return;
    const target = state.players.find((p) => p.id === pid);
    if (!target || target.isHost) return;
    state.players = state.players.filter((p) => p.id !== pid);
    broadcastState();
    notify();
  }

  // ===================== DISASTER EVENT ENGINE =====================
  function tryTriggerDisaster(level) {
    if (!state.settings.disastersEnabled) return null;
    const effNodes = window.TrussSolver.getEffectiveNodes(level, state.loadOverrides);
    const activeSet = new Set();
    level.members.forEach((m) => {
      if (!state.removedIds.includes(m.id)) { activeSet.add(m.n1); activeSet.add(m.n2); }
    });

    const candidates = [];

    const maxY = Math.max(...effNodes.map((n) => n.y));
    const windTargets = effNodes.filter((n) => !n.support && activeSet.has(n.id) && n.y >= maxY * 0.45);
    if (windTargets.length) {
      const target = windTargets[Math.floor(Math.random() * windTargets.length)];
      const nextOv = JSON.parse(JSON.stringify(state.loadOverrides));
      nextOv[target.id] = { fx: (target.fx || 0) + 20, fy: target.fy || 0 };
      candidates.push({
        type: 'GUST',
        targetNodeId: target.id,
        banner: `🌪️ 突發陣風！節點 ${target.id} 水平風力 +20 kN！`,
        nextOv
      });
    }

    const loadedY = effNodes.filter((n) => (n.fy || 0) < -5 && activeSet.has(n.id));
    if (loadedY.length) {
      const src = loadedY[Math.floor(Math.random() * loadedY.length)];
      const neighbors = effNodes.filter((n) =>
        n.id !== src.id && !n.support && activeSet.has(n.id) &&
        Math.abs(n.y - src.y) < 0.6 && (n.fy || 0) === 0
      );
      if (neighbors.length) {
        neighbors.sort((a, b) => Math.abs(a.x - src.x) - Math.abs(b.x - src.x));
        const dst = neighbors[0];
        const nextOv = JSON.parse(JSON.stringify(state.loadOverrides));
        nextOv[src.id] = { fx: src.fx || 0, fy: 0 };
        nextOv[dst.id] = { fx: dst.fx || 0, fy: src.fy };
        candidates.push({
          type: 'TRUCK_MOVE',
          fromNodeId: src.id,
          toNodeId: dst.id,
          targetNodeId: dst.id,
          banner: `🚚 貨車開動！載重從 ${src.id} 移動到 ${dst.id}（零力桿大洗牌！）`,
          nextOv
        });
      }
    }

    if (loadedY.length) {
      const tgt = loadedY[Math.floor(Math.random() * loadedY.length)];
      const nextOv = JSON.parse(JSON.stringify(state.loadOverrides));
      nextOv[tgt.id] = { fx: tgt.fx || 0, fy: (tgt.fy || 0) - 25 };
      candidates.push({
        type: 'OVERLOAD',
        targetNodeId: tgt.id,
        banner: `⚖️ 超重違規卡車！節點 ${tgt.id} 載重暴增 +25 kN！`,
        nextOv
      });
    }

    candidates.sort(() => Math.random() - 0.5);
    for (const cand of candidates) {
      const test = window.TrussSolver.solveTruss(level, state.removedIds, cand.nextOv);
      if (test.stable && test.safe && test.maxRatio < 0.96) {
        state.loadOverrides = cand.nextOv;
        return {
          type: cand.type,
          fromNodeId: cand.fromNodeId || null,
          toNodeId: cand.toNodeId || null,
          targetNodeId: cand.targetNodeId || null,
          banner: cand.banner
        };
      }
    }
    return null;
  }

  // ===================== GAME FLOW =====================
  function startGame() {
    if (role !== 'host') return;
    if (state.players.length < 2) { setStatus('至少需要 2 位玩家（可點補 AI 工程師）！', true); return; }
    const pl = resolvePlaylist();
    if (!pl.length) { setStatus('沒有可遊玩的關卡！', true); return; }
    state.playlist = pl;
    state.roundIndex = 0;
    state.confessions = [];
    const extraTools = pl.length >= 6 ? 2 : 1;
    state.players.forEach((p) => {
      p.score = 0;
      p.zeroForceStreak = 0;
      p.pullsSafe = 0;
      p.pullsZero = 0;
      p.collapses = 0;
      p.scannerLeft = extraTools;
      p.skipLeft = extraTools;
    });
    beginRound(0);
  }

  function beginRound(idx) {
    clearBotTimer();
    state.roundIndex = idx;
    state.phase = 'PLAY';
    state.removedIds = [];
    state.safePullCount = 0;
    state.loadOverrides = {};
    state.aimedMemberId = null;
    state.pendingConfession = null;
    state.turnDirection = 1;
    state.turnIdx = idx % state.players.length;
    state.turnDeadline = state.settings.turnSeconds > 0 ? Date.now() + state.settings.turnSeconds * 1000 : 0;

    const lvl = getCurrentLevel();
    const initSolve = window.TrussSolver.solveTruss(lvl, [], {});
    state.turnHistory = [{
      step: 0,
      label: '初始狀態',
      removedIds: [],
      loadOverrides: {},
      pulledId: null,
      disasterBanner: null,
      maxRatio: initSolve.maxRatio,
      collapsed: false
    }];

    state.lastEvent = {
      seq: ++eventSeq,
      type: 'ROUND_START',
      message: `🏗️ ${lvl.title} 開拆！每抽 3 根將觸發突發災害事件！`
    };
    broadcastState();
    notify();
    scheduleBotIfNeeded();
  }

  function advanceTurn() {
    const n = state.players.length;
    state.turnIdx = (state.turnIdx + state.turnDirection + n) % n;
    state.aimedMemberId = null;
    state.turnDeadline = state.settings.turnSeconds > 0 ? Date.now() + state.settings.turnSeconds * 1000 : 0;
  }

  function scheduleBotIfNeeded() {
    clearBotTimer();
    if (role !== 'host') return;
    if (state.phase === 'PLAY') {
      const active = getActivePlayer();
      if (active && active.isBot) {
        const level = getCurrentLevel();
        const skill = active.name.includes('神眼') || active.name.includes('大師') ? 'smart' : 'normal';
        const chosen = window.TrussSolver.chooseBotMove(level, state.removedIds, skill, state.loadOverrides);
        if (!chosen) return;
        botTimer = setTimeout(() => {
          if (state.phase !== 'PLAY') return;
          state.aimedMemberId = chosen;
          broadcastState();
          notify();
          botTimer = setTimeout(() => {
            if (state.phase !== 'PLAY') return;
            handlePull(active.id, chosen);
          }, 1000);
        }, 850);
      }
    } else if (state.phase === 'CONFESSION') {
      const pc = state.pendingConfession;
      if (pc) {
        const culprit = state.players.find((p) => p.id === pc.culpritId);
        if (culprit && culprit.isBot) {
          botTimer = setTimeout(() => {
            const tpl = window.TrussLevels.CONFESSION_TEMPLATES[Math.floor(Math.random() * window.TrussLevels.CONFESSION_TEMPLATES.length)];
            handleSubmitConfession(culprit.id, `【AI 自動檢討】${tpl}`, null);
          }, 1600);
        }
      }
    }
  }

  // ===================== ACTIONS =====================
  function sendOrRun(type, payload, hostHandler) {
    const active = getActivePlayer();
    const actorId = mode === 'local' ? (active ? active.id : myId) : myId;
    if (mode === 'online' && role === 'guest') {
      publishMsg(activeClient, topicHost(roomCode), { type, senderId: myId, ...payload });
      return;
    }
    hostHandler(actorId);
  }

  function aimMember(memberId) { sendOrRun('AIM', { memberId }, (id) => handleAim(id, memberId)); }
  function pullMember(memberId) { sendOrRun('PULL', { memberId }, (id) => handlePull(id, memberId)); }
  function useSkip() { sendOrRun('USE_SKIP', {}, (id) => handleUseSkip(id)); }
  function useScanner() { sendOrRun('USE_SCANNER', {}, (id) => handleUseScanner(id)); }

  function submitConfession(apologyText, signatureDataUrl) {
    const culpritId = state.pendingConfession ? state.pendingConfession.culpritId : myId;
    if (mode === 'online' && role === 'guest') {
      publishMsg(activeClient, topicHost(roomCode), { type: 'SUBMIT_CONFESSION', senderId: myId, apologyText, signatureDataUrl });
      return;
    }
    handleSubmitConfession(culpritId, apologyText, signatureDataUrl);
  }

  function forceTimeoutPull() {
    if (role !== 'host' || state.phase !== 'PLAY') return;
    const active = getActivePlayer();
    if (!active) return;
    const level = getCurrentLevel();
    const remaining = level.members.filter((m) => !state.removedIds.includes(m.id));
    if (!remaining.length) return;
    const pick = state.aimedMemberId && !state.removedIds.includes(state.aimedMemberId)
      ? state.aimedMemberId
      : remaining[Math.floor(Math.random() * remaining.length)].id;
    handlePull(active.id, pick, true);
  }

  function handleAim(actorId, memberId) {
    if (state.phase !== 'PLAY') return;
    const active = getActivePlayer();
    if (!active || active.id !== actorId) return;
    if (memberId && state.removedIds.includes(memberId)) return;
    state.aimedMemberId = memberId;
    broadcastState();
    notify();
  }

  function handleUseScanner(actorId) {
    if (state.phase !== 'PLAY') return;
    const active = getActivePlayer();
    if (!active || active.id !== actorId || active.scannerLeft <= 0) return;
    active.scannerLeft -= 1;
    state.lastEvent = {
      seq: ++eventSeq,
      type: 'SCANNER',
      actorId: active.id,
      actorName: active.name,
      message: `🔍 ${active.name} 開啟「應力掃描鏡」偷看 4.5 秒！`
    };
    broadcastState();
    notify();
  }

  function handleUseSkip(actorId) {
    if (state.phase !== 'PLAY') return;
    const active = getActivePlayer();
    if (!active || active.id !== actorId || active.skipLeft <= 0) return;
    active.skipLeft -= 1;
    state.turnDirection = -state.turnDirection;
    state.lastEvent = {
      seq: ++eventSeq,
      type: 'SKIP',
      actorId: active.id,
      actorName: active.name,
      message: `⏭️ ${active.name} 打出「甩鍋反轉卡」！順序反轉！`
    };
    advanceTurn();
    broadcastState();
    notify();
    scheduleBotIfNeeded();
  }

  function handlePull(actorId, memberId, isTimeout = false) {
    if (state.phase !== 'PLAY') return;
    const active = getActivePlayer();
    if (!active || active.id !== actorId) return;
    if (!memberId || state.removedIds.includes(memberId)) return;

    clearBotTimer();
    const level = getCurrentLevel();
    const evalResult = window.TrussSolver.evaluatePull(level, state.removedIds, memberId, state.loadOverrides);

    state.removedIds.push(memberId);
    state.aimedMemberId = null;

    if (!evalResult.collapsed) {
      state.safePullCount += 1;
      let streakBonus = 0;
      if (evalResult.category === 'ZERO_FORCE') {
        active.zeroForceStreak += 1;
        active.pullsZero += 1;
        streakBonus = active.zeroForceStreak >= 2 ? (active.zeroForceStreak - 1) * 30 : 0;
      } else {
        active.zeroForceStreak = 0;
      }
      active.pullsSafe += 1;
      const totalPts = evalResult.points + streakBonus;
      active.score += totalPts;

      let disaster = null;
      if (!evalResult.perfectClear && state.safePullCount % 3 === 0) {
        disaster = tryTriggerDisaster(level);
      }

      const postSolve = disaster
        ? window.TrussSolver.solveTruss(level, state.removedIds, state.loadOverrides)
        : evalResult.after;

      state.turnHistory.push({
        step: state.turnHistory.length,
        label: `第 ${state.turnHistory.length} 抽：${active.name} 抽掉 ${memberId}（${evalResult.targetBefore.isZeroForce ? '0 kN 零力桿' : `${evalResult.targetBefore.absForce} kN`}）`,
        removedIds: [...state.removedIds],
        loadOverrides: JSON.parse(JSON.stringify(state.loadOverrides)),
        pulledId: memberId,
        disasterBanner: disaster ? disaster.banner : null,
        maxRatio: postSolve.maxRatio,
        collapsed: false
      });

      if (evalResult.perfectClear) {
        state.players.forEach((p) => { p.score += 100; });
        state.phase = 'ROUND_END';
        state.lastEvent = {
          seq: ++eventSeq,
          type: 'PERFECT_CLEAR',
          actorId: active.id,
          actorName: active.name,
          memberId,
          evalResult,
          pointsDelta: totalPts + 100,
          message: `🏆 神乎其技！${active.name} 抽完最後一根可拆桿 ${memberId}，全場完美清台每人 +100 分！`
        };
      } else {
        const timeoutTag = isTimeout ? '（超時自動抽）' : '';
        const streakTag = streakBonus > 0 ? ` 🔥連擊+${streakBonus}` : '';
        const disTag = disaster ? ` ｜ ${disaster.banner}` : '';
        state.lastEvent = {
          seq: ++eventSeq,
          type: 'PULL_SAFE',
          actorId: active.id,
          actorName: active.name,
          memberId,
          evalResult,
          disaster,
          pointsDelta: totalPts,
          message: `${active.avatar} ${active.name}${timeoutTag} 抽掉 ${memberId}：${evalResult.badge}（+${totalPts}${streakTag}）${disTag}`
        };
        advanceTurn();
      }

      broadcastState();
      notify();
      if (state.phase === 'PLAY') scheduleBotIfNeeded();
      return;
    }

    active.zeroForceStreak = 0;
    active.collapses += 1;
    active.score = Math.max(0, active.score - 80);

    const forceLabel = evalResult.targetBefore.isZeroForce
      ? '0 kN（側向防挫屈零力支撐桿）'
      : `${evalResult.targetBefore.absForce} kN ${evalResult.targetBefore.type === 'tension' ? '拉力' : '壓力'}`;

    state.turnHistory.push({
      step: state.turnHistory.length,
      label: `💥 致命第 ${state.turnHistory.length} 抽：${active.name} 誤抽 ${memberId}（${forceLabel}）→ 倒塌！`,
      removedIds: state.removedIds.slice(0, -1),
      loadOverrides: JSON.parse(JSON.stringify(state.loadOverrides)),
      pulledId: memberId,
      disasterBanner: null,
      maxRatio: evalResult.before.maxRatio,
      collapsed: true,
      failureSummary: evalResult.after.failureSummary
    });

    state.phase = 'CONFESSION';
    state.pendingConfession = {
      culpritId: active.id,
      culpritName: active.name,
      culpritAvatar: active.avatar,
      roundTitle: level.title,
      memberId,
      beforeForceLabel: forceLabel,
      failureMode: evalResult.after.failureMode,
      failureSummary: evalResult.after.failureSummary
    };
    state.lastEvent = {
      seq: ++eventSeq,
      type: 'PULL_COLLAPSE',
      actorId: active.id,
      actorName: active.name,
      memberId,
      evalResult,
      pointsDelta: -80,
      message: `💥 完蛋！${active.name} 抽掉 ${memberId}（${forceLabel}），桁架垮台！請填寫悔過書！`
    };

    broadcastState();
    notify();
    scheduleBotIfNeeded();
  }

  function handleSubmitConfession(actorId, apologyText, signatureDataUrl) {
    if (state.phase !== 'CONFESSION' || !state.pendingConfession) return;
    const pc = state.pendingConfession;
    if (actorId !== pc.culpritId && actorId !== myId) return;

    clearBotTimer();
    const cleanText = (apologyText || window.TrussLevels.CONFESSION_TEMPLATES[0]).trim().slice(0, 180);
    const entry = {
      id: `conf-${Date.now()}`,
      culpritId: pc.culpritId,
      culpritName: pc.culpritName,
      culpritAvatar: pc.culpritAvatar,
      roundTitle: pc.roundTitle,
      memberId: pc.memberId,
      beforeForceLabel: pc.beforeForceLabel,
      failureMode: pc.failureMode,
      failureSummary: pc.failureSummary,
      apologyText: cleanText,
      signatureDataUrl: signatureDataUrl || null,
      timestamp: new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
    };

    state.confessions.push(entry);
    state.pendingConfession = null;
    state.phase = 'ROUND_END';
    state.lastEvent = {
      seq: ++eventSeq,
      type: 'CONFESSION_SIGNED',
      actorName: entry.culpritName,
      confession: entry,
      message: `📜 ${entry.culpritName} 已簽名提交悔過書！`
    };

    broadcastState();
    notify();
  }

  function nextRound() {
    if (role !== 'host') return;
    if (state.roundIndex + 1 < state.playlist.length) beginRound(state.roundIndex + 1);
    else { state.phase = 'FINAL'; broadcastState(); notify(); }
  }

  function playAgain() {
    if (role !== 'host') return;
    clearBotTimer();
    state.phase = 'LOBBY';
    state.roundIndex = 0;
    state.removedIds = [];
    state.loadOverrides = {};
    state.turnHistory = [];
    state.pendingConfession = null;
    state.lastEvent = null;
    broadcastState();
    notify();
  }

  function leaveRoom() {
    cleanupNet();
    state = createInitialState();
    notify();
  }

  return {
    subscribe: (fn) => listeners.push(fn),
    onStatus: (fn) => { statusCallback = fn; },
    getState: () => state,
    getMeta,
    getCurrentLevel,
    getActivePlayer,
    isMyTurn,
    openEditor,
    openFbdPractice,
    quickPlayCustomLevel,
    createOnlineRoom,
    joinOnlineRoom,
    requestSync,
    startLocalLobby,
    updateLocalPlayers,
    updateSettings,
    addBot,
    removePlayer,
    startGame,
    aimMember,
    pullMember,
    useSkip,
    useScanner,
    submitConfession,
    forceTimeoutPull,
    nextRound,
    playAgain,
    leaveRoom
  };
})();

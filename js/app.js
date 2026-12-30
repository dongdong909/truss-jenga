/**
 * Minimalist UI Controller v4 for Truss Jenga
 * Integrates: 8 stages, 4 materials, Disaster VFX, FBD Practice Mode, Collapse Replay Timeline, Fx/Fy Editor
 */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const screens = {
    HOME: $('screen-home'),
    EDITOR: $('screen-editor'),
    FBD_PRACTICE: $('screen-fbd'),
    LOBBY: $('screen-lobby'),
    PLAY: $('screen-play'),
    ROUND_END: $('screen-round-end'),
    FINAL: $('screen-final')
  };

  let gameRenderer = null;
  let forensicRenderer = null;
  let toastTimer = null;
  let lastTickSecond = -1;
  let lastHandledSeq = 0;
  let localXrayUntil = 0;
  let xrayTimeout = null;
  let confessionRevealTimer = null;
  let confessionReadyToShow = false;
  let localPlayerNames = ['攤主', '玩家 2', '玩家 3', '玩家 4'];
  let boothScore = parseInt(localStorage.getItem('truss_jenga_booth_score') || '40', 10);

  // Collapse Replay state
  let replayIdx = 0;
  let replayPlayTimer = null;
  let replayLabelMode = 'smart'; // 'smart' | 'all' | 'none'
  let replayPinnedMemberId = null;
  let replayLastSolve = null;
  let replayPrevSolve = null;

  // Signature Pad
  let sigCanvas = null;
  let sigCtx = null;
  let sigDrawing = false;
  let sigHasInk = false;
  let confessionSeededKey = '';

  document.addEventListener('DOMContentLoaded', () => {
    initRenderers();
    initSignaturePad();
    initGuideModal();
    initLobbyStagePickers();
    window.TutorialUI.init();
    window.FbdPractice.init();
    window.LevelEditor.init({
      onPlay: (customLevel) => {
        showToast(`🚀 開始試玩自定義關卡「${customLevel.title}」！`);
        window.GameSession.quickPlayCustomLevel(customLevel);
      },
      onSaved: (lvl) => {
        refreshLobbyPickers();
        if (lvl) showToast(`💾 已儲存「${lvl.title}」，大廳可勾選加入比賽！`);
      }
    });
    bindEvents();
    checkUrlParams();
    registerSW();

    window.addEventListener('app-toast', (e) => showToast(e.detail));
    window.GameSession.onStatus((msg, isErr) => showToast(msg, isErr));
    window.GameSession.subscribe(renderApp);
    renderApp(window.GameSession.getState(), window.GameSession.getMeta());

    if (!localStorage.getItem('truss_jenga_seen_tutorial') && window.GameSession.getState().phase === 'HOME') {
      setTimeout(() => window.TutorialUI.open(0), 250);
    }

    window.addEventListener('resize', () => {
      if (gameRenderer) gameRenderer.resize();
      if (forensicRenderer) forensicRenderer.resize();
      const ph = window.GameSession.getState().phase;
      if (ph === 'EDITOR') window.LevelEditor.render();
      if (ph === 'FBD_PRACTICE') window.FbdPractice.render();
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) window.GameSession.requestSync();
    });

    setInterval(updateTimerUI, 250);
  });

  function initRenderers() {
    gameRenderer = new window.TrussRenderer.Renderer($('game-canvas'));
    gameRenderer.start();

    forensicRenderer = new window.TrussRenderer.Renderer($('forensic-canvas'));
    forensicRenderer.start();
  }

  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function checkUrlParams() {
    const params = new URLSearchParams(location.search);
    const room = (params.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (room.length === 4) {
      $('input-room-code').value = room;
      showToast(`已帶入房號 ${room}，點「加入房間」即可入座！`);
    }

    const levelCode = params.get('level');
    if (levelCode) {
      const imported = window.TrussLevels.decodeLevelFromShare(levelCode);
      if (imported) {
        window.TrussLevels.saveCustomLevel(imported);
        refreshLobbyPickers();
        window.GameSession.openEditor();
        window.LevelEditor.loadIntoEditor(imported, false);
        window.LevelEditor.renderSavedList();
        showToast(`🎉 已匯入組員分享的自定義關卡「${imported.title}」！`);
      }
    }
  }

  function initLobbyStagePickers() {
    refreshLobbyPickers();
  }

  function refreshLobbyPickers() {
    const builtIn = window.TrussLevels.LEVELS;
    const customs = window.TrussLevels.loadCustomLevels();
    const sel = $('select-builtin-stage');
    if (sel) {
      sel.innerHTML =
        builtIn.map((l, i) => `<option value="${l.id}">#${i + 1} ${l.title}（${l.difficulty}）</option>`).join('') +
        customs.map((c) => `<option value="${c.id}">🛠️ 自定義：${escapeHtml(c.title)}</option>`).join('');
    }
    renderCustomChecklist();
  }

  function renderCustomChecklist() {
    const box = $('lobby-custom-checklist');
    if (!box) return;
    const customs = window.TrussLevels.loadCustomLevels();
    const st = window.GameSession.getState();
    const checkedSet = new Set(st.settings.checkedCustomIds || []);

    if (!customs.length) {
      box.innerHTML = `<div class="muted-text" style="margin:2px;">尚無自定義關卡，先到「自定義關卡編輯器」建立並儲存吧！</div>`;
      return;
    }

    box.innerHTML = customs.map((c) => `
      <label class="check-item">
        <input type="checkbox" data-custom-check="${c.id}" ${checkedSet.has(c.id) ? 'checked' : ''} />
        <span>🛠️ ${escapeHtml(c.title)}（${c.nodes.length}點 ${c.members.length}桿）</span>
      </label>
    `).join('');

    box.querySelectorAll('[data-custom-check]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const cur = new Set(window.GameSession.getState().settings.checkedCustomIds || []);
        if (inp.checked) cur.add(inp.dataset.customCheck);
        else cur.delete(inp.dataset.customCheck);
        window.GameSession.updateSettings({ checkedCustomIds: Array.from(cur) });
      });
    });
  }

  function showToast(msg, isError = false) {
    const el = $('status-toast');
    el.textContent = msg;
    el.classList.remove('hidden', 'error');
    if (isError) el.classList.add('error');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3600);
  }

  function initGuideModal() {
    $('guide-list').innerHTML = window.TrussLevels.MECHANICS_ENCYCLOPEDIA.map((item) => `
      <div class="guide-item">
        <span class="guide-ch">${item.ch}</span>
        <h4>${item.title}</h4>
        <p>${item.desc}</p>
      </div>
    `).join('');
  }

  // ===================== SIGNATURE PAD =====================
  function initSignaturePad() {
    sigCanvas = $('signature-canvas');
    sigCtx = sigCanvas.getContext('2d');
    const getPos = (e) => {
      const rect = sigCanvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (sigCanvas.width / rect.width),
        y: (e.clientY - rect.top) * (sigCanvas.height / rect.height)
      };
    };
    sigCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sigCanvas.setPointerCapture(e.pointerId);
      sigDrawing = true;
      sigHasInk = true;
      const p = getPos(e);
      sigCtx.beginPath();
      sigCtx.moveTo(p.x, p.y);
    });
    sigCanvas.addEventListener('pointermove', (e) => {
      if (!sigDrawing) return;
      e.preventDefault();
      const p = getPos(e);
      sigCtx.lineWidth = 3.2;
      sigCtx.lineCap = 'round';
      sigCtx.lineJoin = 'round';
      sigCtx.strokeStyle = '#0f172a';
      sigCtx.lineTo(p.x, p.y);
      sigCtx.stroke();
    });
    const stopDraw = () => { sigDrawing = false; };
    sigCanvas.addEventListener('pointerup', stopDraw);
    sigCanvas.addEventListener('pointercancel', stopDraw);
  }

  function resetSignaturePad() {
    if (!sigCanvas || !sigCtx) return;
    sigCanvas.width = 280;
    sigCanvas.height = 84;
    sigCtx.fillStyle = '#ffffff';
    sigCtx.fillRect(0, 0, sigCanvas.width, sigCanvas.height);
    sigCtx.fillStyle = '#cbd5e1';
    sigCtx.font = 'bold 13px sans-serif';
    sigCtx.textAlign = 'center';
    sigCtx.fillText('請在此簽名畫押', sigCanvas.width / 2, sigCanvas.height / 2 + 5);
    sigHasInk = false;
  }

  function getSignatureDataUrl() {
    if (!sigCanvas || !sigHasInk) return null;
    try { return sigCanvas.toDataURL('image/png'); } catch (_) { return null; }
  }

  // ===================== COLLAPSE REPLAY CONTROLS =====================
  function stopReplayAutoPlay() {
    if (replayPlayTimer) {
      clearInterval(replayPlayTimer);
      replayPlayTimer = null;
      const btn = $('btn-replay-play');
      if (btn) btn.textContent = '▶️ 自動播放';
    }
  }

  function updateReplayHoverBar(memberId) {
    const bar = $('replay-hover-bar');
    if (!bar) return;
    if (!memberId || !replayLastSolve || !replayLastSolve.memberResults || !replayLastSolve.memberResults[memberId]) {
      bar.classList.remove('active');
      bar.textContent = '👆 滑鼠移到或點擊任一根桿件，可查看該桿精確軸力、上限與應力變化';
      return;
    }
    const level = window.GameSession.getCurrentLevel();
    const mObj = level.members.find((m) => m.id === memberId);
    const mat = window.TrussSolver.getMaterial(mObj && mObj.material);
    const info = replayLastSolve.memberResults[memberId];
    const prevInfo = replayPrevSolve && replayPrevSolve.memberResults && replayPrevSolve.memberResults[memberId];

    const typeText = info.slack
      ? '受壓鬆弛（0 kN）'
      : (info.isZeroForce ? '零力桿（0 kN）' : `${info.force > 0 ? '+' : ''}${info.force} kN（${info.type === 'tension' ? '拉力' : '壓力'}）`);
    const pct = Math.round((info.ratio || 0) * 100);
    let deltaHtml = '';
    if (prevInfo && !info.slack) {
      const diffPct = pct - Math.round((prevInfo.ratio || 0) * 100);
      if (diffPct >= 1) deltaHtml = `｜<span style="color:#dc2626;">較上步 +${diffPct}% ▲</span>`;
      else if (diffPct <= -1) deltaHtml = `｜<span style="color:#059669;">較上步 ${diffPct}% ▼</span>`;
      else deltaHtml = '｜較上步無變化';
    }
    bar.classList.add('active');
    bar.innerHTML = `🔍 <strong>${memberId}</strong>（${mat.name}）｜軸力：<strong>${typeText}</strong>｜應力：<strong>${pct}%</strong>（上限 ${info.capacity} kN）${deltaHtml}`;
  }

  function renderReplayStep(idx) {
    const state = window.GameSession.getState();
    const history = state.turnHistory || [];
    if (!history.length) return;
    replayIdx = Math.max(0, Math.min(history.length - 1, idx));
    const snap = history[replayIdx];
    const prevSnap = replayIdx > 0 ? history[replayIdx - 1] : null;
    const level = window.GameSession.getCurrentLevel();

    const slider = $('replay-slider');
    slider.max = Math.max(0, history.length - 1);
    slider.value = replayIdx;
    $('replay-step-label').textContent = `步驟 ${replayIdx} / ${history.length - 1}（最大應力 ${Math.min(99, Math.round((snap.maxRatio || 0) * 100))}%）`;

    const cap = snap.disasterBanner
      ? `${snap.label} ｜ ${snap.disasterBanner}`
      : (snap.failureSummary ? `${snap.label} — ${snap.failureSummary}` : snap.label);
    $('replay-caption').textContent = cap;

    const solve = window.TrussSolver.solveTruss(level, snap.removedIds, snap.loadOverrides);
    const prevSolve = prevSnap ? window.TrussSolver.solveTruss(level, prevSnap.removedIds, prevSnap.loadOverrides) : null;
    replayLastSolve = solve;
    replayPrevSolve = prevSolve;

    // Detect bars whose stress jumped significantly compared to previous step!
    const jumpedIds = [];
    if (prevSolve && prevSolve.memberResults && solve.memberResults) {
      for (const [mid, info] of Object.entries(solve.memberResults)) {
        const pInfo = prevSolve.memberResults[mid];
        if (!pInfo) continue;
        if ((info.ratio - pInfo.ratio) >= 0.08 || (pInfo.isZeroForce && !info.isZeroForce && info.ratio >= 0.15)) {
          jumpedIds.push(mid);
        }
      }
    }

    // Render clickable step chips
    const chipsEl = $('replay-step-chips');
    if (chipsEl) {
      chipsEl.innerHTML = history.map((h, i) => {
        const shortLbl = i === 0 ? '初始' : (h.collapsed ? `💥 #${i} ${h.pulledId}` : `#${i} ${h.pulledId}${h.disasterBanner ? ' 🌪️' : ''}`);
        return `<button class="step-chip ${i === replayIdx ? 'active' : ''} ${h.collapsed ? 'crash' : ''}" data-rstep="${i}">${shortLbl}</button>`;
      }).join('');
      chipsEl.querySelectorAll('[data-rstep]').forEach((b) => {
        b.addEventListener('click', () => {
          stopReplayAutoPlay();
          window.SoundFX.click();
          renderReplayStep(parseInt(b.dataset.rstep, 10));
        });
      });
    }

    updateReplayHoverBar(replayPinnedMemberId);

    requestAnimationFrame(() => {
      if (!forensicRenderer) return;
      forensicRenderer.resize();
      forensicRenderer.clearCollapse();
      forensicRenderer.setState({
        level,
        removedIds: snap.removedIds,
        loadOverrides: snap.loadOverrides,
        solveResult: solve,
        aimedMemberId: snap.collapsed ? snap.pulledId : null,
        heatmap: true,
        xray: false,
        interactive: false,
        labelMode: replayLabelMode,
        highlightIds: jumpedIds
      });
    });
  }

  // ===================== EVENTS =====================
  function bindEvents() {
    $('btn-tutorial').addEventListener('click', () => { window.SoundFX.click(); window.TutorialUI.open(0); });
    $('btn-home-tutorial').addEventListener('click', () => { window.SoundFX.click(); window.TutorialUI.open(0); });
    $('btn-guide').addEventListener('click', () => { window.SoundFX.click(); $('guide-modal').classList.remove('hidden'); });
    $('btn-close-guide').addEventListener('click', () => { window.SoundFX.click(); $('guide-modal').classList.add('hidden'); });
    $('btn-mute').addEventListener('click', () => {
      const m = window.SoundFX.toggleMute();
      $('btn-mute').textContent = m ? '🔇' : '🔊';
    });
    $('btn-home-nav').addEventListener('click', () => {
      stopReplayAutoPlay();
      const st = window.GameSession.getState();
      if (st.phase === 'EDITOR' || st.phase === 'FBD_PRACTICE' || confirm('確定要離開目前畫面並返回首頁嗎？')) {
        window.SoundFX.click();
        window.GameSession.leaveRoom();
      }
    });

    $('btn-stage-hint').addEventListener('click', () => {
      window.SoundFX.click();
      $('stage-hint-bar').classList.toggle('hidden');
    });

    // Home
    $('btn-create-online').addEventListener('click', () => {
      window.SoundFX.click();
      window.GameSession.createOnlineRoom($('input-nickname').value.trim() || '攤主');
    });
    $('btn-join-online').addEventListener('click', () => {
      window.SoundFX.click();
      window.GameSession.joinOnlineRoom($('input-room-code').value.trim(), $('input-nickname').value.trim() || '挑戰者');
    });
    $('btn-start-local').addEventListener('click', () => {
      window.SoundFX.click();
      const nick = $('input-nickname').value.trim();
      if (nick) localPlayerNames[0] = nick;
      window.GameSession.startLocalLobby(localPlayerNames);
    });
    $('btn-open-editor').addEventListener('click', () => { window.SoundFX.click(); window.GameSession.openEditor(); });
    $('btn-open-fbd').addEventListener('click', () => { window.SoundFX.click(); window.GameSession.openFbdPractice(); });

    // Lobby
    $('btn-copy-link').addEventListener('click', () => {
      const st = window.GameSession.getState();
      const url = `${location.origin}${location.pathname}?room=${st.roomCode}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => showToast('已複製邀請連結！'));
      } else showToast(`房號：${st.roomCode}`);
      window.SoundFX.click();
    });

    $('btn-local-minus').addEventListener('click', () => {
      if (localPlayerNames.length <= 2) return;
      localPlayerNames.pop();
      window.GameSession.updateLocalPlayers(localPlayerNames);
      window.SoundFX.click();
    });
    $('btn-local-plus').addEventListener('click', () => {
      if (localPlayerNames.length >= 5) return;
      localPlayerNames.push(`玩家 ${localPlayerNames.length + 1}`);
      window.GameSession.updateLocalPlayers(localPlayerNames);
      window.SoundFX.click();
    });

    $('setting-preset').addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      window.SoundFX.click();
      const preset = btn.dataset.val;
      const patch = { preset };
      if (preset === 'single') {
        refreshLobbyPickers();
        patch.selectedStageId = $('select-builtin-stage').value;
      }
      if (preset === 'master8_custom') {
        const customs = window.TrussLevels.loadCustomLevels();
        const cur = window.GameSession.getState().settings.checkedCustomIds || [];
        if (!cur.length && customs.length) patch.checkedCustomIds = customs.map((c) => c.id);
      }
      window.GameSession.updateSettings(patch);
    });

    $('select-builtin-stage').addEventListener('change', (e) => {
      window.GameSession.updateSettings({ selectedStageId: e.target.value });
    });
    $('setting-disasters').addEventListener('change', (e) => {
      window.GameSession.updateSettings({ disastersEnabled: e.target.checked });
    });
    $('setting-timer').addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      window.SoundFX.click();
      window.GameSession.updateSettings({ turnSeconds: parseInt(btn.dataset.val, 10) });
    });

    $('btn-add-bot').addEventListener('click', () => window.GameSession.addBot());
    $('btn-start-game').addEventListener('click', () => { window.SoundFX.click(); window.GameSession.startGame(); });

    // Canvas Interaction
    const canvas = $('game-canvas');
    canvas.addEventListener('pointermove', (e) => {
      const st = window.GameSession.getState();
      if (st.phase !== 'PLAY' || !window.GameSession.isMyTurn()) { gameRenderer.hoveredMemberId = null; return; }
      gameRenderer.hoveredMemberId = gameRenderer.hitTestMember(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointerleave', () => { gameRenderer.hoveredMemberId = null; });
    canvas.addEventListener('click', (e) => {
      const st = window.GameSession.getState();
      if (st.phase !== 'PLAY' || !window.GameSession.isMyTurn()) return;
      const hitId = gameRenderer.hitTestMember(e.clientX, e.clientY);
      if (hitId) { window.SoundFX.select(); window.GameSession.aimMember(hitId); }
    });

    $('btn-confirm-pull').addEventListener('click', () => {
      const st = window.GameSession.getState();
      if (st.phase !== 'PLAY' || !window.GameSession.isMyTurn() || !st.aimedMemberId) return;
      window.GameSession.pullMember(st.aimedMemberId);
    });

    $('btn-use-scanner').addEventListener('click', () => {
      const st = window.GameSession.getState();
      const active = window.GameSession.getActivePlayer();
      if (st.phase !== 'PLAY' || !window.GameSession.isMyTurn() || !active || active.scannerLeft <= 0) return;
      window.SoundFX.scan();
      localXrayUntil = Date.now() + 4500;
      clearTimeout(xrayTimeout);
      xrayTimeout = setTimeout(() => {
        localXrayUntil = 0;
        renderApp(window.GameSession.getState(), window.GameSession.getMeta());
      }, 4550);
      window.GameSession.useScanner();
      showToast('🔍 應力掃描鏡啟動 4.5 秒（綠色 0 為零力桿）');
    });

    $('btn-use-skip').addEventListener('click', () => {
      const st = window.GameSession.getState();
      const active = window.GameSession.getActivePlayer();
      if (st.phase !== 'PLAY' || !window.GameSession.isMyTurn() || !active || active.skipLeft <= 0) return;
      window.SoundFX.reverse();
      window.GameSession.useSkip();
    });

    // Replay Controls
    $('replay-slider').addEventListener('input', (e) => {
      stopReplayAutoPlay();
      renderReplayStep(parseInt(e.target.value, 10));
    });
    $('btn-replay-prev').addEventListener('click', () => {
      stopReplayAutoPlay();
      window.SoundFX.click();
      renderReplayStep(replayIdx - 1);
    });
    $('btn-replay-next').addEventListener('click', () => {
      stopReplayAutoPlay();
      window.SoundFX.click();
      renderReplayStep(replayIdx + 1);
    });
    $('btn-replay-play').addEventListener('click', () => {
      const hist = window.GameSession.getState().turnHistory || [];
      if (hist.length <= 1) return;
      if (replayPlayTimer) { stopReplayAutoPlay(); return; }
      window.SoundFX.click();
      if (replayIdx >= hist.length - 1) renderReplayStep(0);
      $('btn-replay-play').textContent = '⏸️ 暫停';
      replayPlayTimer = setInterval(() => {
        if (replayIdx + 1 < hist.length) {
          renderReplayStep(replayIdx + 1);
        } else {
          stopReplayAutoPlay();
        }
      }, 1100);
    });

    // Replay Label Mode Switcher (smart / all / none)
    $('replay-label-mode').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lmode]');
      if (!btn) return;
      replayLabelMode = btn.dataset.lmode;
      document.querySelectorAll('#replay-label-mode [data-lmode]').forEach((b) => b.classList.toggle('active', b === btn));
      window.SoundFX.click();
      renderReplayStep(replayIdx);
    });

    // Replay Fullscreen Expand Toggle
    const toggleReplayExpand = (forceOff = false) => {
      const card = $('replay-main-card');
      const btn = $('btn-replay-expand');
      if (!card || !btn) return;
      const on = forceOff ? false : !card.classList.contains('expanded');
      card.classList.toggle('expanded', on);
      btn.textContent = on ? '🗗 縮小' : '⛶ 放大';
      requestAnimationFrame(() => { if (forensicRenderer) forensicRenderer.resize(); });
    };
    $('btn-replay-expand').addEventListener('click', () => { window.SoundFX.click(); toggleReplayExpand(); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') toggleReplayExpand(true);
    });

    // Replay Canvas Hover & Tap Inspector
    const fCanvas = $('forensic-canvas');
    fCanvas.addEventListener('pointermove', (e) => {
      if (!forensicRenderer) return;
      const hit = forensicRenderer.hitTestMember(e.clientX, e.clientY, true);
      forensicRenderer.hoveredMemberId = hit;
      updateReplayHoverBar(hit || replayPinnedMemberId);
    });
    fCanvas.addEventListener('pointerleave', () => {
      if (!forensicRenderer) return;
      forensicRenderer.hoveredMemberId = replayPinnedMemberId;
      updateReplayHoverBar(replayPinnedMemberId);
    });
    fCanvas.addEventListener('click', (e) => {
      if (!forensicRenderer) return;
      const hit = forensicRenderer.hitTestMember(e.clientX, e.clientY, true);
      replayPinnedMemberId = hit === replayPinnedMemberId ? null : hit;
      forensicRenderer.hoveredMemberId = replayPinnedMemberId;
      if (hit) window.SoundFX.select();
      updateReplayHoverBar(replayPinnedMemberId);
    });

    // Confession
    $('btn-random-confession').addEventListener('click', () => {
      window.SoundFX.click();
      const list = window.TrussLevels.CONFESSION_TEMPLATES;
      const cur = $('confession-textarea').value;
      $('confession-textarea').value = list[(list.indexOf(cur) + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length];
    });
    $('btn-clear-sig').addEventListener('click', () => { window.SoundFX.click(); resetSignaturePad(); });
    $('btn-submit-confession').addEventListener('click', () => {
      window.SoundFX.stamp();
      const text = $('confession-textarea').value.trim() || window.TrussLevels.CONFESSION_TEMPLATES[0];
      window.GameSession.submitConfession(text, getSignatureDataUrl());
    });
    $('btn-host-skip-confession').addEventListener('click', () => {
      window.SoundFX.stamp();
      window.GameSession.submitConfession(`【房主代簽】${window.TrussLevels.CONFESSION_TEMPLATES[0]}`, null);
    });

    $('btn-next-round').addEventListener('click', () => { stopReplayAutoPlay(); window.SoundFX.click(); window.GameSession.nextRound(); });
    $('btn-play-again').addEventListener('click', () => { stopReplayAutoPlay(); window.SoundFX.click(); window.GameSession.playAgain(); });
    $('btn-back-home').addEventListener('click', () => { stopReplayAutoPlay(); window.SoundFX.click(); window.GameSession.leaveRoom(); });

    const updateBoothUI = () => {
      localStorage.setItem('truss_jenga_booth_score', String(boothScore));
      $('booth-score-val').textContent = `${boothScore} 分`;
    };
    $('btn-booth-plus').addEventListener('click', () => { boothScore += 5; updateBoothUI(); window.SoundFX.win(); });
    $('btn-booth-minus').addEventListener('click', () => { boothScore = Math.max(0, boothScore - 5); updateBoothUI(); window.SoundFX.click(); });
    $('btn-booth-reset').addEventListener('click', () => { boothScore = 40; updateBoothUI(); window.SoundFX.click(); });
  }

  // ===================== MAIN RENDER =====================
  function renderApp(state, meta) {
    handleStateEvents(state);
    $('btn-home-nav').classList.toggle('hidden', state.phase === 'HOME');

    const activeScreen = state.phase === 'CONFESSION' ? 'PLAY' : state.phase;
    Object.entries(screens).forEach(([k, el]) => {
      el.classList.toggle('hidden', k !== activeScreen);
    });

    if (state.phase === 'EDITOR') {
      requestAnimationFrame(() => { window.LevelEditor.render(); window.LevelEditor.renderSavedList(); });
    } else if (state.phase === 'FBD_PRACTICE') {
      window.FbdPractice.open();
    } else if (state.phase === 'LOBBY') {
      renderLobby(state, meta);
    } else if (state.phase === 'PLAY' || state.phase === 'CONFESSION') {
      renderPlay(state, meta);
    } else if (state.phase === 'ROUND_END') {
      renderRoundEnd(state, meta);
    } else if (state.phase === 'FINAL') {
      renderFinal(state, meta);
    }

    if (state.phase === 'CONFESSION' && state.pendingConfession && confessionReadyToShow) {
      renderConfessionModal(state, meta);
    } else {
      $('confession-modal').classList.add('hidden');
    }
  }

  function handleStateEvents(state) {
    const ev = state.lastEvent;
    if (!ev || ev.seq === lastHandledSeq) return;
    lastHandledSeq = ev.seq;

    if (ev.type === 'ROUND_START') {
      stopReplayAutoPlay();
      clearTimeout(confessionRevealTimer);
      confessionReadyToShow = false;
      localXrayUntil = 0;
      $('stage-hint-bar').classList.add('hidden');
      if (gameRenderer) gameRenderer.clearCollapse();
    } else if (ev.type === 'PULL_SAFE') {
      const cat = ev.evalResult.category;
      if (ev.disaster) {
        window.SoundFX.disaster();
        if (gameRenderer) gameRenderer.triggerDisaster(ev.disaster);
        showToast(ev.disaster.banner, true);
      } else if (cat === 'ZERO_FORCE') {
        window.SoundFX.pullZero();
      } else if (cat === 'HIGH_RISK') {
        window.SoundFX.pullRisky();
      } else {
        window.SoundFX.pullSafe();
      }
      if (gameRenderer) gameRenderer.triggerPullEffect(ev.memberId, cat);
    } else if (ev.type === 'PERFECT_CLEAR') {
      window.SoundFX.win();
      if (gameRenderer) gameRenderer.triggerPullEffect(ev.memberId, 'ZERO_FORCE');
    } else if (ev.type === 'PULL_COLLAPSE') {
      window.SoundFX.collapse();
      localXrayUntil = 0;
      confessionReadyToShow = false;
      if (gameRenderer) gameRenderer.triggerCollapse(ev.evalResult);
      clearTimeout(confessionRevealTimer);
      confessionRevealTimer = setTimeout(() => {
        confessionReadyToShow = true;
        renderApp(window.GameSession.getState(), window.GameSession.getMeta());
      }, 1750);
    } else if (ev.type === 'CONFESSION_SIGNED') {
      window.SoundFX.stamp();
      confessionReadyToShow = false;
    } else if (ev.type === 'SKIP') {
      window.SoundFX.reverse();
    }
  }

  // ===================== LOBBY =====================
  function renderLobby(state, meta) {
    const isLocal = state.mode === 'local';
    const isHost = meta.role === 'host';

    $('lobby-online-card').classList.toggle('hidden', isLocal);
    $('lobby-local-card').classList.toggle('hidden', !isLocal);
    $('lobby-settings-card').classList.toggle('hidden', !isHost);
    $('lobby-host-controls').classList.toggle('hidden', !isHost);
    $('lobby-guest-wait').classList.toggle('hidden', isHost);

    if (!isLocal) {
      $('lobby-room-code').textContent = state.roomCode;
      window.QRHelper.render($('qr-container'), `${location.origin}${location.pathname}?room=${state.roomCode}`);

      const connBadge = $('lobby-conn-status');
      if (connBadge) {
        connBadge.className = 'conn-badge ' + (meta.connStatus === 'online' ? 'online' : (meta.connStatus === 'error' ? 'error' : 'connecting'));
        connBadge.textContent = meta.connStatus === 'online'
          ? `🟢 雲端房間已上線（${meta.activeBrokerName || 'WSS'}・手機4G/5G可連）`
          : (meta.connStatus === 'error' ? '🔴 連線失敗，請確認網路' : '🟡 連線雲端伺服器中...');
      }

      const isLocalhost = location.hostname === '127.0.0.1' || location.hostname === 'localhost' || location.protocol === 'file:';
      const warnEl = $('lobby-localhost-warn');
      if (warnEl) warnEl.classList.toggle('hidden', !isLocalhost);
    } else {
      $('local-count-display').textContent = `${localPlayerNames.length} 人`;
      const box = $('local-name-list');
      if (box.children.length !== localPlayerNames.length) {
        box.innerHTML = localPlayerNames.map((n, i) => `
          <input type="text" maxlength="10" data-idx="${i}" value="${escapeHtml(n)}" placeholder="玩家 ${i + 1}" />
        `).join('');
        box.querySelectorAll('input').forEach((inp) => {
          inp.addEventListener('input', () => {
            localPlayerNames[parseInt(inp.dataset.idx, 10)] = inp.value;
            window.GameSession.updateLocalPlayers(localPlayerNames);
          });
        });
      }
    }

    document.querySelectorAll('#setting-preset .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.val === state.settings.preset);
    });
    const presetDescMap = {
      beginner4: '固定 4 關簡單題庫（華倫橋、山形屋頂、公園天橋、看板塔），新手秒上手！',
      junior6: '難度平均・隨機抽題：從 16 關題庫隨機抽出 2 簡單 ＋ 2 中等 ＋ 2 困難！',
      master8: '難關多・隨機硬核：從 16 關題庫隨機抽出 5 困難 ＋ 2 中等 ＋ 1 簡單！',
      master8_custom: '8 關力學大師隨機題庫 ＋ 接續挑戰下方勾選的自定義關卡！',
      single: '從 16 關完整題庫或自定義庫中自由指定單一關卡遊玩。'
    };
    const pd = $('lobby-preset-desc');
    if (pd) pd.textContent = presetDescMap[state.settings.preset] || '';

    $('lobby-single-picker').classList.toggle('hidden', state.settings.preset !== 'single');
    $('lobby-custom-checklist-wrap').classList.toggle('hidden', state.settings.preset !== 'master8_custom');
    if (state.settings.preset === 'master8_custom') renderCustomChecklist();

    $('setting-disasters').checked = Boolean(state.settings.disastersEnabled);

    document.querySelectorAll('#setting-timer .seg-btn').forEach((b) => {
      b.classList.toggle('active', parseInt(b.dataset.val, 10) === state.settings.turnSeconds);
    });

    $('lobby-player-count').textContent = `${state.players.length} / 5`;
    $('btn-add-bot').disabled = state.players.length >= 5;
    $('btn-start-game').disabled = state.players.length < 2;

    $('lobby-roster').innerHTML = state.players.map((p) => `
      <div class="roster-item">
        <div class="roster-left">
          <span>${p.avatar}</span>
          <span>${escapeHtml(p.name)}</span>
          ${p.isHost ? '<span class="badge badge-orange">房主</span>' : ''}
          ${p.isBot ? '<span class="badge">AI</span>' : ''}
        </div>
        ${isHost && !p.isHost && (!isLocal || p.isBot)
          ? `<button class="btn-mini" data-kick="${p.id}">移除</button>`
          : '<span style="font-size:11.5px;color:#059669;">就緒</span>'}
      </div>
    `).join('');

    $('lobby-roster').querySelectorAll('[data-kick]').forEach((btn) => {
      btn.addEventListener('click', () => window.GameSession.removePlayer(btn.dataset.kick));
    });
  }

  // ===================== PLAY SCREEN =====================
  function renderPlay(state, meta) {
    const level = window.GameSession.getCurrentLevel();
    const totalRounds = Math.max(1, (state.playlist && state.playlist.length) || 1);
    const active = window.GameSession.getActivePlayer();
    const myTurn = state.phase === 'PLAY' && window.GameSession.isMyTurn();
    const solveRes = window.TrussSolver.solveTruss(level, state.removedIds, state.loadOverrides);

    const shortName = level.title.includes('｜') ? level.title.split('｜')[1] : level.title;
    const diffTag = level.difficulty ? ` [${level.difficulty.split(' ')[0]}]` : '';
    $('play-round-pill').textContent = `${state.roundIndex + 1}/${totalRounds} ${shortName}${diffTag}`;
    $('stage-hint-bar').textContent = `💡 ${level.briefing}`;

    // Disaster countdown pill
    const disPill = $('play-disaster-pill');
    if (state.settings.disastersEnabled) {
      disPill.classList.remove('hidden');
      const remToDis = 3 - (state.safePullCount % 3);
      disPill.textContent = remToDis === 1 ? '🌪️ 下抽災害！' : `🌪️ 剩 ${remToDis} 抽`;
      disPill.className = 'hud-pill ' + (remToDis === 1 ? 'danger' : 'warn');
    } else {
      disPill.classList.add('hidden');
    }

    const pct = Math.min(99, Math.round((solveRes.maxRatio || 0) * 100));
    const tp = $('play-tension-pill');
    tp.className = 'hud-pill ' + (pct >= 80 ? 'danger' : (pct >= 62 ? 'warn' : 'ok'));
    tp.textContent = pct >= 80 ? `危急 ${pct}%` : (pct >= 62 ? `緊繃 ${pct}%` : `穩固 ${pct}%`);

    const hud = $('turn-banner');
    hud.classList.toggle('my-turn', myTurn);
    $('turn-dir-badge').textContent = state.turnDirection === 1 ? '➡️' : '⬅️';

    if (state.phase === 'CONFESSION') $('turn-label').textContent = '💥 結構垮台！';
    else if (myTurn) $('turn-label').textContent = `${active.avatar} 輪到 ${active.name}`;
    else if (active) $('turn-label').textContent = `⏳ ${active.name} 思考中`;

    const hasSpecialMat = level.members.some((m) => m.material && m.material !== 'steel');
    $('material-legend').classList.toggle('hidden', !hasSpecialMat);

    requestAnimationFrame(() => {
      if (!gameRenderer) return;
      gameRenderer.resize();
      gameRenderer.setState({
        level,
        removedIds: state.removedIds,
        loadOverrides: state.loadOverrides,
        solveResult: solveRes,
        aimedMemberId: state.aimedMemberId,
        xray: Date.now() < localXrayUntil,
        heatmap: false,
        interactive: myTurn
      });
    });

    const ticker = $('event-ticker');
    ticker.className = 'floating-ticker';
    if (state.aimedMemberId && myTurn) {
      const mObj = level.members.find((m) => m.id === state.aimedMemberId);
      const mat = window.TrussSolver.getMaterial(mObj && mObj.material);
      ticker.textContent = `已瞄準 ${state.aimedMemberId}（${mat.name}）— 確認後按下方「抽掉」`;
    } else if (state.aimedMemberId && active) {
      ticker.textContent = `😱 ${active.name} 正在瞄準桿件 ${state.aimedMemberId}...`;
    } else if (state.lastEvent && state.lastEvent.message) {
      ticker.textContent = state.lastEvent.message;
      if (state.lastEvent.disaster) ticker.classList.add('crash');
      else if (state.lastEvent.type === 'PULL_SAFE') {
        const cat = state.lastEvent.evalResult.category;
        if (cat === 'ZERO_FORCE') ticker.classList.add('zero');
        else if (cat === 'HIGH_RISK') ticker.classList.add('risk');
      } else if (state.lastEvent.type === 'PULL_COLLAPSE') {
        ticker.classList.add('crash');
      }
    }

    const pullBtn = $('btn-confirm-pull');
    if (myTurn && state.aimedMemberId) {
      pullBtn.disabled = false;
      pullBtn.classList.add('ready-pull');
      pullBtn.textContent = `🔧 抽掉桿件 ${state.aimedMemberId}`;
    } else if (myTurn) {
      pullBtn.disabled = true;
      pullBtn.classList.remove('ready-pull');
      pullBtn.textContent = '點選上方任一根桿件';
    } else {
      pullBtn.disabled = true;
      pullBtn.classList.remove('ready-pull');
      pullBtn.textContent = active ? `等待 ${active.name}...` : '等待中...';
    }

    const me = state.mode === 'local' ? active : state.players.find((p) => p.id === meta.myId);
    const scanLeft = me ? me.scannerLeft : 0;
    const skipLeft = me ? me.skipLeft : 0;
    $('scanner-count').textContent = scanLeft;
    $('skip-count').textContent = skipLeft;
    $('btn-use-scanner').disabled = !myTurn || scanLeft <= 0;
    $('btn-use-skip').disabled = !myTurn || skipLeft <= 0;

    $('play-scoreboard').innerHTML = state.players.map((p, idx) => `
      <div class="score-chip ${idx === state.turnIdx ? 'active' : ''}">
        <div>
          <div>${p.avatar} ${escapeHtml(p.name)}</div>
          <div class="score-chip-sub">🎯${p.pullsZero} 📜${p.collapses}</div>
        </div>
        <span class="score-chip-pts">${p.score}</span>
      </div>
    `).join('');

    updateTimerUI();
  }

  function updateTimerUI() {
    const state = window.GameSession.getState();
    const meta = window.GameSession.getMeta();
    const pill = $('turn-timer-pill');
    if (!pill) return;

    if (state.phase !== 'PLAY' || !state.turnDeadline || state.settings.turnSeconds <= 0) {
      pill.textContent = '∞';
      pill.classList.remove('urgent');
      return;
    }

    const remMs = Math.max(0, state.turnDeadline - Date.now());
    const remSec = Math.ceil(remMs / 1000);
    pill.textContent = `${remSec}s`;
    pill.classList.toggle('urgent', remSec <= 5);

    if (remSec <= 5 && remSec > 0 && remSec !== lastTickSecond) {
      lastTickSecond = remSec;
      window.SoundFX.tick();
    }

    if (remMs <= 0 && meta.role === 'host') {
      const active = window.GameSession.getActivePlayer();
      if (active && !active.isBot) window.GameSession.forceTimeoutPull();
    }
  }

  // ===================== CONFESSION MODAL =====================
  function renderConfessionModal(state, meta) {
    const pc = state.pendingConfession;
    if (!pc) return;
    $('confession-modal').classList.remove('hidden');

    const modeMap = {
      MECHANISM: '幾何機構失穩（連桿折疊）',
      BUCKLING: '受壓桿歐拉挫屈',
      RUPTURE: '受拉桿超載斷裂'
    };

    $('confession-forensics').innerHTML = `
      <div><strong>肇事者：</strong>${pc.culpritAvatar} ${escapeHtml(pc.culpritName)}（-80 分）</div>
      <div><strong>誤抽桿件：</strong><code>${pc.memberId}</code>（原受力：${escapeHtml(pc.beforeForceLabel)}）</div>
      <div><strong>死因：</strong>${modeMap[pc.failureMode] || '結構失效'} — ${escapeHtml(pc.failureSummary)}</div>
    `;

    const culprit = state.players.find((p) => p.id === pc.culpritId);
    const canWrite = (state.mode === 'local' && culprit && !culprit.isBot)
      || (state.mode === 'online' && meta.myId === pc.culpritId);

    $('confession-editor').classList.toggle('hidden', !canWrite);
    $('confession-wait').classList.toggle('hidden', canWrite);

    const key = `${state.roundIndex}-${pc.culpritId}-${pc.memberId}`;
    if (canWrite && confessionSeededKey !== key) {
      confessionSeededKey = key;
      const tpls = window.TrussLevels.CONFESSION_TEMPLATES;
      $('confession-textarea').value = tpls[Math.floor(Math.random() * tpls.length)];
      setTimeout(resetSignaturePad, 30);
    }

    if (!canWrite) {
      $('confession-wait-msg').textContent = culprit && culprit.isBot
        ? `🤖 ${pc.culpritName} 正在列印 AI 悔過書...`
        : `😈 ${pc.culpritName} 正在簽寫悔過書...`;
      $('btn-host-skip-confession').classList.toggle('hidden', meta.role !== 'host' || (culprit && culprit.isBot));
    }
  }

  // ===================== ROUND END (WITH COLLAPSE REPLAY!) =====================
  function renderRoundEnd(state, meta) {
    const level = window.GameSession.getCurrentLevel();
    const totalRounds = Math.max(1, (state.playlist && state.playlist.length) || 1);
    const isPerfect = state.lastEvent && state.lastEvent.type === 'PERFECT_CLEAR';

    $('round-end-title').textContent = `🎬 ${level.title}・應力熱力回放`;
    const tag = $('round-end-tag');
    tag.className = 'badge ' + (isPerfect ? 'badge-green' : 'badge-red');
    tag.textContent = isPerfect ? '完美清台' : '事故復盤';

    $('round-end-desc').textContent = '拖曳下方時間軸滑桿或按「自動播放」，重看每一抽的應力如何一步步轉移！';

    // Initialize Collapse Replay to the final step!
    replayPinnedMemberId = null;
    const card = $('replay-main-card');
    if (card) card.classList.remove('expanded');
    const expBtn = $('btn-replay-expand');
    if (expBtn) expBtn.textContent = '⛶ 放大';
    const hist = state.turnHistory || [];
    if (hist.length > 0) renderReplayStep(hist.length - 1);

    const confWrap = $('round-end-confession-wrap');
    if (state.lastEvent && state.lastEvent.type === 'CONFESSION_SIGNED' && state.lastEvent.confession) {
      confWrap.classList.remove('hidden');
      confWrap.innerHTML = buildConfessionCardHtml(state.lastEvent.confession);
    } else {
      confWrap.classList.add('hidden');
      confWrap.innerHTML = '';
    }

    $('lesson-title').textContent = level.lessonTitle;
    $('lesson-text').textContent = level.lessonText;

    const sorted = [...state.players].sort((a, b) => b.score - a.score);
    $('round-end-leaderboard').innerHTML = sorted.map((p, i) => `
      <div class="lb-row ${i === 0 ? 'first' : ''}">
        <div class="lb-left">
          <span>${i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : `#${i + 1}`))}</span>
          <span>${p.avatar} ${escapeHtml(p.name)}</span>
        </div>
        <span class="lb-score">${p.score} 分</span>
      </div>
    `).join('');

    const isHost = meta.role === 'host';
    $('round-end-host-wrap').classList.toggle('hidden', !isHost);
    $('round-end-guest-wait').classList.toggle('hidden', isHost);
    $('btn-next-round').textContent = (state.roundIndex + 1 < totalRounds)
      ? `進入第 ${state.roundIndex + 2} 關 →`
      : '查看最終頒獎台 →';
  }

  // ===================== FINAL =====================
  function renderFinal(state, meta) {
    const sorted = [...state.players].sort((a, b) => b.score - a.score);
    const top3 = [sorted[1], sorted[0], sorted[2]].filter(Boolean);
    const medals = { 0: '🥇', 1: '🥈', 2: '🥉' };

    $('final-podium').innerHTML = top3.map((p) => {
      const rank = sorted.indexOf(p);
      return `
        <div class="podium-col p${rank + 1}">
          <div class="podium-medal">${medals[rank]}</div>
          <div class="podium-name">${p.avatar} ${escapeHtml(p.name)}</div>
          <div class="podium-pts">${p.score} 分</div>
        </div>
      `;
    }).join('');

    const zeroKing = [...state.players].sort((a, b) => b.pullsZero - a.pullsZero)[0];
    const confKing = [...state.players].sort((a, b) => b.collapses - a.collapses)[0];
    const awards = [];
    if (zeroKing && zeroKing.pullsZero > 0) awards.push(`<span class="badge badge-green">🎯 零力神眼：${escapeHtml(zeroKing.name)} (${zeroKing.pullsZero})</span>`);
    if (confKing && confKing.collapses > 0) awards.push(`<span class="badge badge-red">📜 悔過大戶：${escapeHtml(confKing.name)} (${confKing.collapses})</span>`);
    $('final-awards').innerHTML = awards.join('');

    $('final-ranking-list').innerHTML = sorted.map((p, i) => `
      <div class="lb-row ${i === 0 ? 'first' : ''}">
        <div class="lb-left">
          <span>#${i + 1}</span>
          <span>${p.avatar} ${escapeHtml(p.name)}</span>
          <span class="label-sm">零力×${p.pullsZero}・垮台×${p.collapses}</span>
        </div>
        <span class="lb-score">${p.score} 分</span>
      </div>
    `).join('');

    const wall = $('final-confession-wall');
    wall.innerHTML = state.confessions.length === 0
      ? `<div class="wait-banner">🎉 本局零事故，無人寫悔過書！</div>`
      : state.confessions.map(buildConfessionCardHtml).join('');

    const hostPlayer = state.players.find((p) => p.isHost) || sorted[0];
    const hostWon = sorted[0] && hostPlayer && sorted[0].id === hostPlayer.id;
    $('bonus-match-verdict').textContent = hostWon
      ? `🎉 房主「${hostPlayer.name}」奪冠！`
      : `本局冠軍為「${sorted[0].name}」。`;
    $('booth-score-val').textContent = `${boothScore} 分`;
    $('btn-play-again').classList.toggle('hidden', meta.role !== 'host');
  }

  function buildConfessionCardHtml(c) {
    return `
      <div class="confession-card">
        <div class="confession-stamp-corner">結構<br>不合格</div>
        <div class="confession-header" style="padding-bottom:5px;margin-bottom:8px;">
          <div class="confession-org">悔過書｜${escapeHtml(c.roundTitle)}（${c.timestamp}）</div>
        </div>
        <div class="forensics-box">
          <strong>${c.culpritAvatar} ${escapeHtml(c.culpritName)}</strong> 誤抽 <code>${c.memberId}</code>（${escapeHtml(c.beforeForceLabel)}）<br>
          ${escapeHtml(c.failureSummary)}
        </div>
        <div class="confession-quote">「${escapeHtml(c.apologyText)}」</div>
        <div class="confession-sig-row">
          ${c.signatureDataUrl
            ? `<img class="confession-sig-img" src="${c.signatureDataUrl}" alt="簽名" />`
            : `<strong style="font-size:14px;">${escapeHtml(c.culpritName)}（畫押）</strong>`}
          <div class="red-seal-inline">已收執</div>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
})();

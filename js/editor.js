/**
 * Visual Snap-Grid Custom Truss Level Editor v4
 * Features:
 * - Exact Vertical (Fy) and Horizontal (Fx) load sliders & numeric inputs per node
 * - 4 Engineering Materials selector (steel / cable / ibeam / bamboo)
 * - Save & Save-as-New buttons so users can create unlimited custom levels without overwriting
 * - Live DSM physics verification (including slack cables!) & shareable URL encoding
 */
window.LevelEditor = (() => {
  'use strict';

  const GRID_COLS = 10;
  const GRID_ROWS = 6;
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  let canvas = null;
  let ctx = null;
  let width = 760;
  let height = 400;
  let dpr = 1;
  let tx = { scale: 50, ox: 50, oy: 340 };

  let tool = 'node'; // 'node' | 'member' | 'load' | 'delete'
  let activeMaterial = 'steel';
  let showXray = true;
  let connectFromId = null;
  let selectedNodeId = 'C';
  let hoverGrid = null;
  let onPlayCallback = null;
  let onSavedCallback = null;

  let draft = createStarterBridge();

  function createBlank() {
    return {
      id: 'custom-' + Date.now(),
      isCustom: true,
      title: '我的自創桁架',
      theme: 'bridge',
      briefing: '玩家自定義桁架！找出裡面的零力桿與冗餘桿！',
      lessonTitle: '自定義桁架結構復盤',
      lessonText: '透過自己設計節點、支撐、材質與外力，最能體會靜定與超靜定結構的差異！',
      nodes: [
        { id: 'A', x: 1, y: 0, support: 'pin', fx: 0, fy: 0 },
        { id: 'B', x: 9, y: 0, support: 'roller_x', fx: 0, fy: 0 }
      ],
      members: []
    };
  }

  function createStarterBridge() {
    return {
      id: 'custom-' + Date.now(),
      isCustom: true,
      title: '我的自創大橋',
      theme: 'bridge',
      briefing: '自定義桁架挑戰！試著切換材質或調整外力大小！',
      lessonTitle: '自定義桁架結構復盤',
      lessonText: '透過自己設計節點、支撐與材質，最能體會零力桿與超靜定結構的威力！',
      nodes: [
        { id: 'A', x: 1, y: 0, support: 'pin', fx: 0, fy: 0 },
        { id: 'B', x: 3, y: 0, support: null, fx: 0, fy: 0 },
        { id: 'C', x: 5, y: 0, support: null, fx: 0, fy: -50 },
        { id: 'D', x: 7, y: 0, support: null, fx: 0, fy: 0 },
        { id: 'E', x: 9, y: 0, support: 'roller_x', fx: 0, fy: 0 },
        { id: 'F', x: 1, y: 2, support: null, fx: 0, fy: 0 },
        { id: 'G', x: 3, y: 2, support: null, fx: 0, fy: 0 },
        { id: 'H', x: 5, y: 2, support: null, fx: 0, fy: 0 },
        { id: 'I', x: 7, y: 2, support: null, fx: 0, fy: 0 },
        { id: 'J', x: 9, y: 2, support: null, fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'B-C', n1: 'B', n2: 'C', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'C-D', n1: 'C', n2: 'D', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'D-E', n1: 'D', n2: 'E', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'F-G', n1: 'F', n2: 'G', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'G-H', n1: 'G', n2: 'H', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'H-I', n1: 'H', n2: 'I', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'I-J', n1: 'I', n2: 'J', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'A-F', n1: 'A', n2: 'F', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'B-G', n1: 'B', n2: 'G', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'C-H', n1: 'C', n2: 'H', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'D-I', n1: 'D', n2: 'I', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'E-J', n1: 'E', n2: 'J', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'A-G', n1: 'A', n2: 'G', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'G-C', n1: 'G', n2: 'C', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'C-I', n1: 'C', n2: 'I', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'I-E', n1: 'I', n2: 'E', material: 'steel', tMax: 165, buckleK: 1500 }
      ]
    };
  }

  function nextNodeId() {
    const used = new Set(draft.nodes.map((n) => n.id));
    for (const ch of ALPHABET) if (!used.has(ch)) return ch;
    let idx = 1;
    while (used.has(`N${idx}`)) idx++;
    return `N${idx}`;
  }

  function init({ onPlay, onSaved }) {
    onPlayCallback = onPlay;
    onSavedCallback = onSaved;
    canvas = document.getElementById('editor-canvas');
    ctx = canvas.getContext('2d');
    bindEditorUI();
    resize();
    syncInspectorUI();
    render();
    renderSavedList();
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    width = Math.max(300, Math.round(rect.width || 720));
    height = Math.max(260, Math.round(rect.height || 380));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const padX = 54, padTop = 48, padBottom = 52;
    const scale = Math.min((width - padX * 2) / GRID_COLS, (height - padTop - padBottom) / GRID_ROWS);
    const drawnW = GRID_COLS * scale;
    const drawnH = GRID_ROWS * scale;
    tx = {
      scale,
      ox: (width - drawnW) / 2,
      oy: padTop + (height - padTop - padBottom - drawnH) / 2 + drawnH
    };
  }

  function w2s(x, y) { return { x: tx.ox + x * tx.scale, y: tx.oy - y * tx.scale }; }

  function s2wSnap(px, py) {
    return {
      x: Math.max(0, Math.min(GRID_COLS, Math.round((px - tx.ox) / tx.scale))),
      y: Math.max(0, Math.min(GRID_ROWS, Math.round((tx.oy - py) / tx.scale)))
    };
  }

  function findNodeNear(px, py, maxR = 18) {
    let best = null, bestD = maxR;
    for (const n of draft.nodes) {
      const p = w2s(n.x, n.y);
      const d = Math.hypot(px - p.x, py - p.y);
      if (d < bestD) { bestD = d; best = n; }
    }
    return best;
  }

  function findMemberNear(px, py, maxD = 14) {
    let best = null, bestD = maxD;
    for (const m of draft.members) {
      const n1 = draft.nodes.find((n) => n.id === m.n1);
      const n2 = draft.nodes.find((n) => n.id === m.n2);
      if (!n1 || !n2) continue;
      const a = w2s(n1.x, n1.y), b = w2s(n2.x, n2.y);
      const d = segDist(px, py, a.x, a.y, b.x, b.y);
      if (d < bestD) { bestD = d; best = m; }
    }
    return best;
  }

  function segDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy;
    if (!len2) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function validateDraft() {
    if (draft.nodes.length < 3 || draft.members.length < 2) {
      return { valid: false, reason: '至少需要 3 個節點與 2 根桿件', solve: null, zeroCount: 0, safeCount: 0 };
    }
    if (draft.nodes.filter((n) => n.support).length < 2) {
      return { valid: false, reason: '至少需要 2 個支撐（例：1 Pin + 1 Roller）', solve: null, zeroCount: 0, safeCount: 0 };
    }
    if (!draft.nodes.some((n) => Math.abs(n.fx || 0) > 0 || Math.abs(n.fy || 0) > 0)) {
      return { valid: false, reason: '請選取節點並在下方設定外力數值（Fy 或 Fx）', solve: null, zeroCount: 0, safeCount: 0 };
    }

    const { before, candidates } = window.TrussSolver.analyzeAllCandidates(draft, []);
    if (!before.stable || !before.safe) {
      return { valid: false, reason: before.failureSummary || '初始結構不穩定或超載！', solve: before, zeroCount: 0, safeCount: 0 };
    }
    return {
      valid: true,
      reason: `結構穩固（最大應力 ${Math.round(before.maxRatio * 100)}%）`,
      solve: before,
      zeroCount: candidates.filter((c) => c.safe && c.isZeroForce).length,
      safeCount: candidates.filter((c) => c.safe).length
    };
  }

  function syncInspectorUI() {
    const node = draft.nodes.find((n) => n.id === selectedNodeId) || draft.nodes[0] || null;
    const panel = document.getElementById('ed-node-inspector');
    if (!panel) return;
    if (!node) {
      panel.classList.add('hidden');
      return;
    }
    selectedNodeId = node.id;
    panel.classList.remove('hidden');
    document.getElementById('ed-sel-node-name').textContent = `節點 ${node.id} (${node.x}, ${node.y})`;
    document.getElementById('ed-node-support').value = node.support || '';
    document.getElementById('ed-fy-range').value = node.fy || 0;
    document.getElementById('ed-fy-num').value = node.fy || 0;
    document.getElementById('ed-fx-range').value = node.fx || 0;
    document.getElementById('ed-fx-num').value = node.fx || 0;
  }

  function handleCanvasClick(e) {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const hitNode = findNodeNear(px, py);

    if (tool === 'node') {
      if (hitNode) {
        selectedNodeId = hitNode.id;
        syncInspectorUI();
        if (window.SoundFX) window.SoundFX.select();
      } else {
        const g = s2wSnap(px, py);
        const dup = draft.nodes.find((n) => Math.abs(n.x - g.x) < 0.2 && Math.abs(n.y - g.y) < 0.2);
        if (!dup && draft.nodes.length < 24) {
          const newNode = { id: nextNodeId(), x: g.x, y: g.y, support: null, fx: 0, fy: 0 };
          draft.nodes.push(newNode);
          selectedNodeId = newNode.id;
          syncInspectorUI();
          if (window.SoundFX) window.SoundFX.select();
        }
      }
    } else if (tool === 'load') {
      if (hitNode) {
        selectedNodeId = hitNode.id;
        syncInspectorUI();
        if (window.SoundFX) window.SoundFX.select();
      }
    } else if (tool === 'member') {
      if (!hitNode) {
        // Click an existing member to change its material to activeMaterial!
        const hitMem = findMemberNear(px, py);
        if (hitMem) {
          const mat = window.TrussSolver.getMaterial(activeMaterial);
          hitMem.material = mat.id;
          hitMem.tMax = mat.tMax;
          hitMem.buckleK = mat.buckleK;
          hitMem.ea = mat.ea;
          if (window.SoundFX) window.SoundFX.click();
        }
        connectFromId = null;
      } else if (!connectFromId) {
        connectFromId = hitNode.id;
        selectedNodeId = hitNode.id;
        syncInspectorUI();
        if (window.SoundFX) window.SoundFX.select();
      } else if (connectFromId === hitNode.id) {
        connectFromId = null;
      } else {
        const a = connectFromId, b = hitNode.id;
        const existIdx = draft.members.findIndex((m) => (m.n1 === a && m.n2 === b) || (m.n1 === b && m.n2 === a));
        const mat = window.TrussSolver.getMaterial(activeMaterial);
        if (existIdx >= 0) {
          if ((draft.members[existIdx].material || 'steel') !== mat.id) {
            // Update material if different; otherwise remove!
            draft.members[existIdx].material = mat.id;
            draft.members[existIdx].tMax = mat.tMax;
            draft.members[existIdx].buckleK = mat.buckleK;
            draft.members[existIdx].ea = mat.ea;
          } else {
            draft.members.splice(existIdx, 1);
          }
          if (window.SoundFX) window.SoundFX.click();
        } else {
          draft.members.push({ id: `${a}-${b}`, n1: a, n2: b, material: mat.id, tMax: mat.tMax, buckleK: mat.buckleK, ea: mat.ea });
          if (window.SoundFX) window.SoundFX.pullSafe();
        }
        connectFromId = null;
      }
    } else if (tool === 'delete') {
      if (hitNode) {
        draft.nodes = draft.nodes.filter((n) => n.id !== hitNode.id);
        draft.members = draft.members.filter((m) => m.n1 !== hitNode.id && m.n2 !== hitNode.id);
        if (connectFromId === hitNode.id) connectFromId = null;
        if (selectedNodeId === hitNode.id) selectedNodeId = draft.nodes[0] ? draft.nodes[0].id : null;
        syncInspectorUI();
        if (window.SoundFX) window.SoundFX.click();
      } else {
        const hitMem = findMemberNear(px, py);
        if (hitMem) {
          draft.members = draft.members.filter((m) => m.id !== hitMem.id);
          if (window.SoundFX) window.SoundFX.click();
        }
      }
    }

    render();
  }

  function render() {
    if (!ctx) return;
    resize();
    const check = validateDraft();
    updateValidationBar(check);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let x = 0; x <= GRID_COLS; x++) {
      const p1 = w2s(x, 0), p2 = w2s(x, GRID_ROWS);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    for (let y = 0; y <= GRID_ROWS; y++) {
      const p1 = w2s(0, y), p2 = w2s(GRID_COLS, y);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }

    if (tool === 'node' && hoverGrid) {
      const hp = w2s(hoverGrid.x, hoverGrid.y);
      ctx.fillStyle = 'rgba(234, 88, 12, 0.22)';
      ctx.beginPath(); ctx.arc(hp.x, hp.y, 12, 0, Math.PI * 2); ctx.fill();
    }

    const resMap = (check.solve && check.solve.memberResults) || {};
    for (const m of draft.members) {
      const n1 = draft.nodes.find((n) => n.id === m.n1);
      const n2 = draft.nodes.find((n) => n.id === m.n2);
      if (!n1 || !n2) continue;
      const a = w2s(n1.x, n1.y), b = w2s(n2.x, n2.y);
      const info = resMap[m.id];
      const mat = window.TrussSolver.getMaterial(m.material);

      let color = mat.color;
      let dashed = mat.id === 'cable';
      if (showXray && info && check.solve && check.solve.stable) {
        if (info.isZeroForce || info.slack) { color = '#059669'; dashed = true; }
        else if (info.type === 'tension') color = '#2563eb';
        else color = '#dc2626';
      }

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = mat.width;
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash([7, 5]);

      if (info && info.slack) {
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + 14;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(mx, my, b.x, b.y); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.setLineDash([]);

      if (showXray && info && check.solve && check.solve.stable) {
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const lbl = info.slack ? '鬆弛0' : (info.isZeroForce ? '0' : `${info.force > 0 ? '+' : ''}${Math.round(info.force)}`);
        ctx.font = '800 10px sans-serif';
        const tw = ctx.measureText(lbl).width + 8;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(mx - tw / 2, my - 8, tw, 16, 8) : ctx.rect(mx - tw / 2, my - 8, tw, 16);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, mx, my + 0.5);
      }
      ctx.restore();
    }

    for (const n of draft.nodes) {
      const p = w2s(n.x, n.y);

      if (n.support === 'pin') {
        ctx.fillStyle = '#fb923c'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(p.x, p.y + 6); ctx.lineTo(p.x - 9, p.y + 19); ctx.lineTo(p.x + 9, p.y + 19); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (n.support === 'roller_x') {
        ctx.fillStyle = '#34d399'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(p.x, p.y + 13, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (n.support === 'roller_y') {
        ctx.fillStyle = '#34d399'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(p.x - 12, p.y, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      if (n.fy && Math.abs(n.fy) > 0) {
        const down = n.fy < 0;
        ctx.strokeStyle = '#dc2626'; ctx.fillStyle = '#dc2626'; ctx.lineWidth = 2.5;
        const yStart = down ? p.y - 34 : p.y + 34;
        const yEnd = down ? p.y - 12 : p.y + 12;
        ctx.beginPath(); ctx.moveTo(p.x, yStart); ctx.lineTo(p.x, yEnd); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p.x, down ? p.y - 10 : p.y + 10);
        ctx.lineTo(p.x - 5, down ? p.y - 18 : p.y + 18);
        ctx.lineTo(p.x + 5, down ? p.y - 18 : p.y + 18);
        ctx.closePath(); ctx.fill();
        ctx.font = '800 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`${n.fy}kN`, p.x, down ? p.y - 38 : p.y + 44);
      }
      if (n.fx && Math.abs(n.fx) > 0) {
        const right = n.fx > 0;
        ctx.strokeStyle = '#0284c7'; ctx.fillStyle = '#0284c7'; ctx.lineWidth = 2.5;
        const xStart = right ? p.x - 38 : p.x + 38;
        const xEnd = right ? p.x - 13 : p.x + 13;
        ctx.beginPath(); ctx.moveTo(xStart, p.y); ctx.lineTo(xEnd, p.y); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(right ? p.x - 11 : p.x + 11, p.y);
        ctx.lineTo(right ? p.x - 19 : p.x + 19, p.y - 5);
        ctx.lineTo(right ? p.x - 19 : p.x + 19, p.y + 5);
        ctx.closePath(); ctx.fill();
        ctx.font = '800 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`Fx ${n.fx}`, right ? p.x - 25 : p.x + 25, p.y - 9);
      }

      const isConn = connectFromId === n.id;
      const isSel = selectedNodeId === n.id;
      if (isSel) {
        ctx.fillStyle = 'rgba(234, 88, 12, 0.2)';
        ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = isConn ? '#fde047' : (isSel ? '#fed7aa' : (n.support ? '#fef08a' : '#ffffff'));
      ctx.strokeStyle = (isConn || isSel) ? '#ea580c' : '#0f172a';
      ctx.lineWidth = (isConn || isSel) ? 2.8 : 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.id, p.x, p.y + 0.5);
    }

    ctx.restore();
  }

  function updateValidationBar(check) {
    const statusEl = document.getElementById('ed-status');
    const statsEl = document.getElementById('ed-stats');
    const playBtn = document.getElementById('btn-ed-play');
    const saveBtn = document.getElementById('btn-ed-save');
    const saveNewBtn = document.getElementById('btn-ed-save-new');
    const shareBtn = document.getElementById('btn-ed-share');

    if (check.valid) {
      statusEl.className = 'hud-pill ok';
      statusEl.textContent = `✅ ${check.reason}`;
      statsEl.textContent = `🎯 零力桿 ${check.zeroCount} 根・可安全抽除 ${check.safeCount} 根`;
      playBtn.disabled = false;
      saveBtn.disabled = false;
      saveNewBtn.disabled = false;
      shareBtn.disabled = false;
    } else {
      statusEl.className = 'hud-pill danger';
      statusEl.textContent = `⚠️ ${check.reason}`;
      statsEl.textContent = `節點 ${draft.nodes.length}・桿件 ${draft.members.length}`;
      playBtn.disabled = true;
      saveBtn.disabled = true;
      saveNewBtn.disabled = true;
      shareBtn.disabled = true;
    }
  }

  function getFinalizedDraft(forceNewId = false) {
    const titleInp = document.getElementById('ed-title');
    const themeSel = document.getElementById('ed-theme');
    return {
      ...JSON.parse(JSON.stringify(draft)),
      id: forceNewId ? ('custom-' + Date.now()) : (draft.id || ('custom-' + Date.now())),
      isCustom: true,
      title: (titleInp.value || '我的自創桁架').trim().slice(0, 20),
      theme: themeSel.value || 'bridge'
    };
  }

  function loadIntoEditor(lvl, asNewCopy = false) {
    const copy = JSON.parse(JSON.stringify(lvl));
    if (asNewCopy) {
      copy.id = 'custom-' + Date.now();
      copy.title = `${(copy.title.split('｜')[1] || copy.title).slice(0, 12)} 改`;
    }
    const minX = Math.min(...copy.nodes.map((n) => n.x));
    const maxX = Math.max(...copy.nodes.map((n) => n.x));
    const minY = Math.min(...copy.nodes.map((n) => n.y));
    const maxY = Math.max(...copy.nodes.map((n) => n.y));
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    if (minX < 0 || maxX > GRID_COLS || minY < 0 || maxY > GRID_ROWS) {
      const s = Math.min(GRID_COLS / spanX, GRID_ROWS / spanY, 1);
      copy.nodes.forEach((n) => {
        n.x = Math.round((n.x - minX) * s * 2) / 2;
        n.y = Math.round((n.y - minY) * s * 2) / 2;
      });
    }
    draft = copy;
    connectFromId = null;
    selectedNodeId = draft.nodes[0] ? draft.nodes[0].id : null;
    document.getElementById('ed-title').value = draft.title;
    document.getElementById('ed-theme').value = draft.theme || 'bridge';
    syncInspectorUI();
    render();
  }

  function renderSavedList() {
    const container = document.getElementById('ed-saved-list');
    if (!container) return;
    const list = window.TrussLevels.loadCustomLevels();
    if (!list.length) {
      container.innerHTML = `<div class="muted-text" style="margin:4px 0;">尚無儲存的自定義關卡，設計完按「儲存」或「另存新關卡」就能在大廳勾選！</div>`;
      return;
    }
    container.innerHTML = list.map((lvl) => `
      <div class="roster-item">
        <div class="roster-left">
          <span>🛠️ ${escapeHtml(lvl.title)}</span>
          <span class="badge">${lvl.nodes.length}點 ${lvl.members.length}桿</span>
        </div>
        <div style="display:flex;gap:5px;">
          <button class="btn-mini" data-ed-load="${lvl.id}">編輯</button>
          <button class="btn-mini" data-ed-play="${lvl.id}">試玩</button>
          <button class="btn-mini" data-ed-del="${lvl.id}">刪除</button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('[data-ed-load]').forEach((b) => {
      b.addEventListener('click', () => {
        const found = list.find((x) => x.id === b.dataset.edLoad);
        if (found) loadIntoEditor(found, false);
      });
    });
    container.querySelectorAll('[data-ed-play]').forEach((b) => {
      b.addEventListener('click', () => {
        const found = list.find((x) => x.id === b.dataset.edPlay);
        if (found && onPlayCallback) onPlayCallback(found);
      });
    });
    container.querySelectorAll('[data-ed-del]').forEach((b) => {
      b.addEventListener('click', () => {
        window.TrussLevels.deleteCustomLevel(b.dataset.edDel);
        renderSavedList();
        if (onSavedCallback) onSavedCallback();
      });
    });
  }

  function bindEditorUI() {
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      hoverGrid = s2wSnap(e.clientX - rect.left, e.clientY - rect.top);
      if (tool === 'node') render();
    });
    canvas.addEventListener('pointerleave', () => { hoverGrid = null; render(); });
    canvas.addEventListener('click', handleCanvasClick);

    document.getElementById('ed-tools').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tool]');
      if (!btn) return;
      tool = btn.dataset.tool;
      connectFromId = null;
      document.querySelectorAll('#ed-tools [data-tool]').forEach((b) => b.classList.toggle('active', b === btn));
      if (window.SoundFX) window.SoundFX.click();
      render();
    });

    document.getElementById('ed-material').addEventListener('change', (e) => {
      activeMaterial = e.target.value;
      if (window.SoundFX) window.SoundFX.click();
    });

    // Exact Node Inspector bindings (Support + Fy slider/num + Fx slider/num!)
    const applyNodePatch = (patch) => {
      const node = draft.nodes.find((n) => n.id === selectedNodeId);
      if (!node) return;
      Object.assign(node, patch);
      syncInspectorUI();
      render();
    };

    document.getElementById('ed-node-support').addEventListener('change', (e) => {
      applyNodePatch({ support: e.target.value || null });
    });

    const fyRange = document.getElementById('ed-fy-range');
    const fyNum = document.getElementById('ed-fy-num');
    const fxRange = document.getElementById('ed-fx-range');
    const fxNum = document.getElementById('ed-fx-num');

    fyRange.addEventListener('input', () => applyNodePatch({ fy: Number(fyRange.value) }));
    fyNum.addEventListener('input', () => applyNodePatch({ fy: Number(fyNum.value) || 0 }));
    fxRange.addEventListener('input', () => applyNodePatch({ fx: Number(fxRange.value) }));
    fxNum.addEventListener('input', () => applyNodePatch({ fx: Number(fxNum.value) || 0 }));

    document.querySelectorAll('[data-quick-fy]').forEach((b) => {
      b.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.click();
        applyNodePatch({ fy: Number(b.dataset.quickFy) });
      });
    });
    document.querySelectorAll('[data-quick-fx]').forEach((b) => {
      b.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.click();
        applyNodePatch({ fx: Number(b.dataset.quickFx) });
      });
    });

    document.getElementById('ed-xray-toggle').addEventListener('change', (e) => {
      showXray = e.target.checked;
      render();
    });

    document.getElementById('btn-ed-clear').addEventListener('click', () => {
      draft = createBlank();
      connectFromId = null;
      selectedNodeId = draft.nodes[0].id;
      document.getElementById('ed-title').value = draft.title;
      syncInspectorUI();
      if (window.SoundFX) window.SoundFX.click();
      render();
    });

    document.getElementById('btn-ed-starter').addEventListener('click', () => {
      draft = createStarterBridge();
      connectFromId = null;
      selectedNodeId = 'C';
      document.getElementById('ed-title').value = draft.title;
      syncInspectorUI();
      if (window.SoundFX) window.SoundFX.click();
      render();
    });

    const sel = document.getElementById('ed-clone-select');
    sel.innerHTML = `<option value="">複製 16 大題庫關卡修改...</option>` +
      window.TrussLevels.LEVELS.map((l, i) => `<option value="${i}">#${i + 1} ${l.title}（${l.difficulty}）</option>`).join('');
    sel.addEventListener('change', () => {
      const idx = parseInt(sel.value, 10);
      if (!Number.isNaN(idx) && window.TrussLevels.LEVELS[idx]) loadIntoEditor(window.TrussLevels.LEVELS[idx], true);
      sel.value = '';
    });

    document.getElementById('btn-ed-save').addEventListener('click', () => {
      if (!validateDraft().valid) return;
      const lvl = getFinalizedDraft(false);
      window.TrussLevels.saveCustomLevel(lvl);
      draft = lvl;
      renderSavedList();
      if (onSavedCallback) onSavedCallback(lvl);
      if (window.SoundFX) window.SoundFX.pullZero();
    });

    document.getElementById('btn-ed-save-new').addEventListener('click', () => {
      if (!validateDraft().valid) return;
      const lvl = getFinalizedDraft(true);
      window.TrussLevels.saveCustomLevel(lvl);
      draft = lvl;
      renderSavedList();
      if (onSavedCallback) onSavedCallback(lvl);
      if (window.SoundFX) window.SoundFX.pullZero();
    });

    document.getElementById('btn-ed-play').addEventListener('click', () => {
      if (!validateDraft().valid) return;
      const lvl = getFinalizedDraft(false);
      window.TrussLevels.saveCustomLevel(lvl);
      renderSavedList();
      if (onPlayCallback) onPlayCallback(lvl);
    });

    document.getElementById('btn-ed-share').addEventListener('click', () => {
      if (!validateDraft().valid) return;
      const lvl = getFinalizedDraft(false);
      const code = window.TrussLevels.encodeLevelForShare(lvl);
      const shareUrl = `${location.origin}${location.pathname}?level=${code}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(() => {
          window.dispatchEvent(new CustomEvent('app-toast', { detail: '🔗 已複製自定義關卡連結！' }));
        });
      } else {
        prompt('複製自定義關卡連結：', shareUrl);
      }
      if (window.SoundFX) window.SoundFX.click();
    });

    document.getElementById('ed-title').value = draft.title;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  return { init, render, resize, loadIntoEditor, renderSavedList };
})();

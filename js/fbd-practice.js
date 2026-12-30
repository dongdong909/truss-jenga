/**
 * Interactive Free-Body Diagram (FBD) & Method of Joints Practice Mode (單人練習／題庫模式)
 * - Select any of the 8 built-in trusses as a problem bank
 * - Click any node on the truss to slice out its zoomed Free-Body Diagram (FBD) SVG
 * - Displays live ΣFx = 0 and ΣFy = 0 equilibrium equations with angles
 * - Toggle between "教學詳解模式" and "✏️ 互動手算測驗" (guess Zero/Tension/Compression + kN!)
 */
window.FbdPractice = (() => {
  'use strict';

  let renderer = null;
  let stageIdx = 0;
  let selectedNodeId = 'B';
  let quizMode = false;
  let quizTargetMemberId = null;
  let quizStreak = 0;

  function init() {
    const canvas = document.getElementById('fbd-truss-canvas');
    renderer = new window.TrussRenderer.Renderer(canvas);
    renderer.start();

    const sel = document.getElementById('fbd-stage-select');
    sel.innerHTML = window.TrussLevels.LEVELS.map((l, i) =>
      `<option value="${i}">#${i + 1} ${l.title}（${l.difficulty}）</option>`
    ).join('');

    sel.addEventListener('change', () => {
      stageIdx = parseInt(sel.value, 10) || 0;
      const lvl = window.TrussLevels.LEVELS[stageIdx];
      selectedNodeId = lvl.nodes[1] ? lvl.nodes[1].id : lvl.nodes[0].id;
      pickQuizTarget();
      render();
    });

    document.getElementById('fbd-mode-group').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fbd-mode]');
      if (!btn) return;
      quizMode = btn.dataset.fbdMode === 'quiz';
      document.querySelectorAll('#fbd-mode-group [data-fbd-mode]').forEach((b) => b.classList.toggle('active', b === btn));
      pickQuizTarget();
      if (window.SoundFX) window.SoundFX.click();
      render();
    });

    canvas.addEventListener('click', (e) => {
      const hitNodeId = renderer.hitTestNode(e.clientX, e.clientY, 24);
      if (hitNodeId) {
        selectedNodeId = hitNodeId;
        pickQuizTarget();
        if (window.SoundFX) window.SoundFX.select();
        render();
      }
    });

    document.getElementById('btn-fbd-check').addEventListener('click', checkQuizAnswer);
    document.getElementById('fbd-quiz-type').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qtype]');
      if (!btn) return;
      document.querySelectorAll('#fbd-quiz-type [data-qtype]').forEach((b) => b.classList.toggle('active', b === btn));
      const inp = document.getElementById('fbd-quiz-val');
      if (btn.dataset.qtype === 'zero') { inp.value = '0'; inp.disabled = true; }
      else { inp.disabled = false; if (inp.value === '0') inp.value = ''; }
    });
  }

  function open() {
    pickQuizTarget();
    requestAnimationFrame(() => {
      if (renderer) renderer.resize();
      render();
    });
  }

  function pickQuizTarget() {
    const lvl = window.TrussLevels.LEVELS[stageIdx];
    const fbd = window.TrussSolver.getNodeFBD(lvl, selectedNodeId, []);
    if (!fbd || !fbd.attached.length) { quizTargetMemberId = null; return; }
    // Prefer a zero-force member or first attached member
    const zero = fbd.attached.find((a) => a.isZeroForce);
    quizTargetMemberId = zero ? zero.memberId : fbd.attached[0].memberId;
    const fb = document.getElementById('fbd-quiz-feedback');
    if (fb) { fb.textContent = ''; fb.className = 'tut-quiz-msg hidden'; }
    const valInp = document.getElementById('fbd-quiz-val');
    if (valInp) { valInp.value = ''; valInp.disabled = false; }
    document.querySelectorAll('#fbd-quiz-type [data-qtype]').forEach((b, i) => b.classList.toggle('active', i === 0));
  }

  function render() {
    const lvl = window.TrussLevels.LEVELS[stageIdx];
    const fbd = window.TrussSolver.getNodeFBD(lvl, selectedNodeId, []);
    if (!fbd) return;

    renderer.resize();
    renderer.setState({
      level: lvl,
      removedIds: [],
      solveResult: fbd.solve,
      selectedNodeId,
      xray: !quizMode,
      interactive: false
    });

    document.getElementById('fbd-node-title').textContent = `節點 ${fbd.node.id} 自由體圖（FBD）`;
    document.getElementById('fbd-streak-badge').textContent = `🔥 連對 ${quizStreak} 題`;

    // Render Zoomed FBD SVG
    document.getElementById('fbd-diagram-box').innerHTML = buildFbdSvg(fbd);

    // Build clean ΣFx = 0 and ΣFy = 0 equations (no double signs!)
    const fxTerms = [];
    const fyTerms = [];
    const pushTerm = (arr, val, label) => {
      const sign = val >= 0 ? (arr.length ? ' + ' : '') : (arr.length ? ' - ' : '-');
      arr.push(`${sign}${Math.abs(val)}${label ? ` (${label})` : ''}`);
    };
    if (fbd.fx) pushTerm(fxTerms, fbd.fx, '外力');
    if (fbd.fy) pushTerm(fyTerms, fbd.fy, '外力');
    if (fbd.reaction.rx) pushTerm(fxTerms, fbd.reaction.rx, 'Rx');
    if (fbd.reaction.ry) pushTerm(fyTerms, fbd.reaction.ry, 'Ry');

    fbd.attached.forEach((a) => {
      const hideAns = quizMode && a.memberId === quizTargetMemberId;
      if (Math.abs(a.cos) > 0.02) {
        if (hideAns) {
          const sign = a.cos >= 0 ? (fxTerms.length ? ' + ' : '') : (fxTerms.length ? ' - ' : '-');
          const mag = Math.abs(Math.abs(a.cos) - 1) < 0.02 ? '' : `·${Math.abs(a.cos).toFixed(2)}`;
          fxTerms.push(`${sign}F(${a.memberId})${mag}`);
        } else {
          const comp = Math.round(a.force * a.cos * 10) / 10;
          pushTerm(fxTerms, comp, a.memberId);
        }
      }
      if (Math.abs(a.sin) > 0.02) {
        if (hideAns) {
          const sign = a.sin >= 0 ? (fyTerms.length ? ' + ' : '') : (fyTerms.length ? ' - ' : '-');
          const mag = Math.abs(Math.abs(a.sin) - 1) < 0.02 ? '' : `·${Math.abs(a.sin).toFixed(2)}`;
          fyTerms.push(`${sign}F(${a.memberId})${mag}`);
        } else {
          const comp = Math.round(a.force * a.sin * 10) / 10;
          pushTerm(fyTerms, comp, a.memberId);
        }
      }
    });

    document.getElementById('fbd-eq-box').innerHTML = `
      <div class="fbd-eq"><strong>ΣFx = 0：</strong><code>${fxTerms.length ? fxTerms.join('') : '0'} = 0</code></div>
      <div class="fbd-eq"><strong>ΣFy = 0：</strong><code>${fyTerms.length ? fyTerms.join('') : '0'} = 0</code></div>
    `;

    // Hint for Zero-Force rule!
    const zeroHint = document.getElementById('fbd-rule-hint');
    const unloaded = !fbd.node.support && fbd.fx === 0 && fbd.fy === 0;
    if (unloaded && fbd.attached.length === 2) {
      zeroHint.textContent = '💡 觀察：此節點無外力、無支撐且只連 2 根不共線桿件（法則 ①）→ 兩根皆為 0 kN 零力桿！';
    } else if (unloaded && fbd.attached.length === 3) {
      zeroHint.textContent = '💡 觀察：此節點無外力、無支撐且連 3 根桿件（檢查法則 ②：若有 2 根共線，第 3 根必為 0 kN）！';
    } else {
      zeroHint.textContent = '💡 提示：點擊上方桁架任意節點即可切換切面，對該點列 ΣFx=0 與 ΣFy=0！';
    }

    // Quiz panel visibility
    const qPanel = document.getElementById('fbd-quiz-panel');
    qPanel.classList.toggle('hidden', !quizMode || !quizTargetMemberId);
    if (quizMode && quizTargetMemberId) {
      document.getElementById('fbd-quiz-prompt').innerHTML =
        `✏️ 題目：根據節點 <strong>${fbd.node.id}</strong> 的 FBD，請問桿件 <code>${quizTargetMemberId}</code> 的受力狀態與大小約為多少？`;
    }
  }

  function buildFbdSvg(fbd) {
    const cx = 160, cy = 110, R = 68;
    let lines = '';

    // Attached member vectors
    fbd.attached.forEach((a) => {
      const hide = quizMode && a.memberId === quizTargetMemberId;
      const ex = cx + a.cos * R;
      const ey = cy - a.sin * R;
      const col = hide ? '#ea580c' : (a.isZeroForce ? '#059669' : (a.type === 'tension' ? '#2563eb' : '#dc2626'));
      const dash = (a.isZeroForce && !hide) ? 'stroke-dasharray="6 4"' : '';
      const lbl = hide ? `${a.memberId} = ?` : `${a.memberId}: ${a.isZeroForce ? '0' : `${a.force > 0 ? '+' : ''}${a.force}`}`;
      const lx = cx + a.cos * (R + 24);
      const ly = cy - a.sin * (R + 18);

      lines += `
        <line x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${col}" stroke-width="4" stroke-linecap="round" ${dash}/>
        <text x="${Math.max(36, Math.min(284, lx)).toFixed(1)}" y="${Math.max(14, Math.min(208, ly)).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${col}">${lbl}</text>
      `;
    });

    // External Load & Reaction arrows
    if (fbd.fy) {
      const down = fbd.fy < 0;
      const y1 = down ? cy - 52 : cy + 52;
      const y2 = down ? cy - 14 : cy + 14;
      lines += `<line x1="${cx}" y1="${y1}" x2="${cx}" y2="${y2}" stroke="#dc2626" stroke-width="3"/>`;
      lines += `<text x="${cx + 34}" y="${down ? cy - 40 : cy + 44}" font-size="10" font-weight="800" fill="#dc2626">Fy=${fbd.fy}</text>`;
    }
    if (fbd.fx) {
      const right = fbd.fx > 0;
      const x1 = right ? cx - 58 : cx + 58;
      const x2 = right ? cx - 14 : cx + 14;
      lines += `<line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="#0284c7" stroke-width="3"/>`;
      lines += `<text x="${right ? cx - 44 : cx + 44}" y="${cy - 10}" text-anchor="middle" font-size="10" font-weight="800" fill="#0284c7">Fx=${fbd.fx}</text>`;
    }
    if (fbd.reaction.ry) {
      lines += `<text x="${cx}" y="${cy + 34}" text-anchor="middle" font-size="10" font-weight="800" fill="#059669">Ry=${fbd.reaction.ry} kN</text>`;
    }
    if (fbd.reaction.rx) {
      lines += `<text x="${cx - 46}" y="${cy + 18}" text-anchor="middle" font-size="10" font-weight="800" fill="#059669">Rx=${fbd.reaction.rx} kN</text>`;
    }

    return `
      <svg viewBox="0 0 320 220" class="tut-svg">
        <rect width="320" height="220" rx="12" fill="#f8fafc"/>
        <line x1="20" y1="${cy}" x2="300" y2="${cy}" stroke="#e2e8f0" stroke-dasharray="4 4"/>
        <line x1="${cx}" y1="15" x2="${cx}" y2="205" stroke="#e2e8f0" stroke-dasharray="4 4"/>
        ${lines}
        <circle cx="${cx}" cy="${cy}" r="12" fill="#fef08a" stroke="#0f172a" stroke-width="2.4"/>
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">${fbd.node.id}</text>
      </svg>
    `;
  }

  function checkQuizAnswer() {
    const lvl = window.TrussLevels.LEVELS[stageIdx];
    const fbd = window.TrussSolver.getNodeFBD(lvl, selectedNodeId, []);
    const target = fbd && fbd.attached.find((a) => a.memberId === quizTargetMemberId);
    if (!target) return;

    const activeBtn = document.querySelector('#fbd-quiz-type .seg-btn.active');
    const chosenType = activeBtn ? activeBtn.dataset.qtype : 'zero';
    const numVal = Math.abs(parseFloat(document.getElementById('fbd-quiz-val').value));
    const fb = document.getElementById('fbd-quiz-feedback');

    const trueType = target.isZeroForce ? 'zero' : target.type;
    let ok = chosenType === trueType;
    if (ok && trueType !== 'zero' && !Number.isNaN(numVal)) {
      const tol = Math.max(4, target.absForce * 0.18);
      ok = Math.abs(numVal - target.absForce) <= tol;
    }

    fb.classList.remove('hidden', 'correct', 'wrong');
    if (ok) {
      quizStreak++;
      fb.classList.add('correct');
      fb.textContent = `🎉 答對了！桿件 ${target.memberId} 真實軸力為 ${target.isZeroForce ? '0 kN（零力桿）' : `${target.force > 0 ? '+' : ''}${target.force} kN（${target.type === 'tension' ? '拉力' : '壓力'}）`}！`;
      if (window.SoundFX) window.SoundFX.pullZero();
    } else {
      quizStreak = 0;
      fb.classList.add('wrong');
      fb.textContent = `😅 再算算看！正確答案是 ${target.isZeroForce ? '0 kN（零力桿）' : `${target.force > 0 ? '+' : ''}${target.force} kN（${target.type === 'tension' ? '拉力' : '壓力'}）`}。`;
      if (window.SoundFX) window.SoundFX.creak();
    }
    document.getElementById('fbd-streak-badge').textContent = `🔥 連對 ${quizStreak} 題`;
  }

  return { init, open, render };
})();

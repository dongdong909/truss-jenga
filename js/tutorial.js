/**
 * Interactive Visual Onboarding Tutorial (前導教學)
 * Covers:
 * 1. Zero-Force Member Rule 1 (Two non-collinear bars at unloaded joint)
 * 2. Zero-Force Member Rule 2 (Three-bar T-joint + Buckling warning + interactive spot test)
 * 3. How to Calculate Member Forces (Method of Joints 3-step worked example)
 * 4. Game Flow, Lifelines & Confession Letter
 */
window.TutorialUI = (() => {
  'use strict';

  const SLIDES = [
    {
      badge: '教學 1 / 4｜零力桿件法則 ①',
      title: '如何找出零力桿？看「兩桿無載轉角」',
      svg: `
        <svg viewBox="0 0 360 150" class="tut-svg">
          <rect width="360" height="150" rx="12" fill="#f8fafc"/>
          <!-- Active rest of truss -->
          <line x1="150" y1="115" x2="290" y2="115" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <line x1="150" y1="35" x2="290" y2="35" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <line x1="150" y1="115" x2="220" y2="35" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <line x1="220" y1="35" x2="290" y2="115" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <!-- Zero-force corner G(70,35) -->
          <line x1="70" y1="35" x2="150" y2="35" stroke="#10b981" stroke-width="7" stroke-dasharray="8 6" stroke-linecap="round"/>
          <line x1="70" y1="35" x2="70" y2="115" stroke="#10b981" stroke-width="7" stroke-dasharray="8 6" stroke-linecap="round"/>
          <line x1="70" y1="115" x2="150" y2="115" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <line x1="70" y1="115" x2="150" y2="35" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <!-- Highlight circle on Joint G -->
          <circle cx="70" cy="35" r="20" fill="rgba(16,185,129,0.16)" stroke="#10b981" stroke-width="2" stroke-dasharray="4 3"/>
          <!-- Nodes -->
          <circle cx="70" cy="35" r="10" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>
          <text x="70" y="39" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">G</text>
          <circle cx="70" cy="115" r="9" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
          <text x="70" y="119" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">A</text>
          <circle cx="150" cy="35" r="9" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
          <text x="150" y="39" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">H</text>
          <!-- Badges -->
          <rect x="92" y="12" width="44" height="18" rx="9" fill="#059669"/>
          <text x="114" y="24" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">0 kN</text>
          <rect x="14" y="66" width="44" height="18" rx="9" fill="#059669"/>
          <text x="36" y="78" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">0 kN</text>
          <!-- Callout -->
          <text x="195" y="140" text-anchor="middle" font-size="11" font-weight="700" fill="#059669">節點 G 無外力、無支撐、只連兩根不共線桿 → 全為零力桿！</text>
        </svg>
      `,
      body: `
        <div class="tut-points">
          <div class="tut-point"><strong>判斷條件：</strong>節點 <code>G</code> 沒有外力、也沒有支撐，且只連著 <strong>2 根不共線的桿件</strong>（<code>G-H</code> 與 <code>A-G</code>）。</div>
          <div class="tut-point"><strong>力學原理：</strong>對節點 G 列平衡 <code>ΣFx = 0</code> → <code>F(G-H) = 0</code>；<code>ΣFy = 0</code> → <code>F(A-G) = 0</code>。</div>
          <div class="tut-point highlight-green"><strong>遊戲秘訣：</strong>看到這種「孤單沒負載的轉角／天線架」，兩根都能無痛抽掉，穩拿 <strong>+150 分神眼獎</strong>！</div>
        </div>
      `
    },
    {
      badge: '教學 2 / 4｜零力桿件法則 ②',
      title: '如何找出零力桿？看「三桿 T 字共線節點」',
      svg: `
        <svg viewBox="0 0 360 150" class="tut-svg">
          <rect width="360" height="150" rx="12" fill="#f8fafc"/>
          <!-- Collinear tension chord A-B-C -->
          <line x1="40" y1="105" x2="180" y2="105" stroke="#2563eb" stroke-width="7" stroke-linecap="round"/>
          <line x1="180" y1="105" x2="320" y2="105" stroke="#2563eb" stroke-width="7" stroke-linecap="round"/>
          <!-- Perpendicular zero-force bar B-H -->
          <line x1="180" y1="105" x2="180" y2="28" stroke="#10b981" stroke-width="7" stroke-dasharray="8 6" stroke-linecap="round"/>
          <!-- Highlight circle on Joint B -->
          <circle cx="180" cy="105" r="22" fill="rgba(16,185,129,0.16)" stroke="#10b981" stroke-width="2" stroke-dasharray="4 3"/>
          <!-- Nodes -->
          <circle cx="40" cy="105" r="9" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
          <text x="40" y="109" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">A</text>
          <circle cx="180" cy="105" r="10" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>
          <text x="180" y="109" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">B</text>
          <circle cx="320" cy="105" r="9" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
          <text x="320" y="109" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">C</text>
          <circle cx="180" cy="28" r="9" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
          <text x="180" y="32" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">H</text>
          <!-- Force tags -->
          <rect x="86" y="80" width="54" height="18" rx="9" fill="#2563eb"/>
          <text x="113" y="92" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">+50 kN</text>
          <rect x="220" y="80" width="54" height="18" rx="9" fill="#2563eb"/>
          <text x="247" y="92" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">+50 kN</text>
          <rect x="192" y="54" width="46" height="18" rx="9" fill="#059669"/>
          <text x="215" y="66" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">0 kN!</text>
          <text x="180" y="140" text-anchor="middle" font-size="11" font-weight="700" fill="#059669">垂直方向無其他力：ΣFy = 0 ⇒ 側邊桿 B-H 必為 0 kN！</text>
        </svg>
      `,
      body: `
        <div class="tut-points">
          <div class="tut-point"><strong>判斷條件：</strong>無外力節點 <code>B</code> 連著 <strong>3 根桿件</strong>，其中 2 根在同一直線上（<code>A-B</code> 與 <code>B-C</code>）。</div>
          <div class="tut-point"><strong>力學原理：</strong>垂直於直線的方向只有 <code>B-H</code> 一根桿件，由 <code>ΣFy = 0</code> 必得 <code>F(B-H) = 0</code>！</div>
          <div class="tut-point highlight-amber"><strong>⚠️ 高手陷阱提醒：</strong>若共線弦桿正在<strong>受壓 🔴</strong>（如懸臂下弦），抽掉側邊零力桿會讓受壓桿長度變 2 倍、抗壓強度暴跌剩 1/4（歐拉挫屈）！</div>
        </div>
      `
    },
    {
      badge: '教學 3 / 4｜桿件受力計算',
      title: '如何手算桿件受力？「節點法」3 步驟',
      svg: `
        <svg viewBox="0 0 360 156" class="tut-svg">
          <rect width="360" height="156" rx="12" fill="#f8fafc"/>
          <!-- Triangle truss A(70,120), B(290,120), C(180,38) -->
          <line x1="70" y1="120" x2="290" y2="120" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>
          <line x1="70" y1="120" x2="180" y2="38" stroke="#dc2626" stroke-width="6" stroke-linecap="round"/>
          <line x1="290" y1="120" x2="180" y2="38" stroke="#dc2626" stroke-width="6" stroke-linecap="round"/>
          <!-- Load at C: 60 kN down -->
          <line x1="180" y1="6" x2="180" y2="27" stroke="#dc2626" stroke-width="3"/>
          <polygon points="180,30 175,21 185,21" fill="#dc2626"/>
          <text x="218" y="18" font-size="10.5" font-weight="800" fill="#dc2626">外力 60 kN ↓</text>
          <!-- Reactions at A & B -->
          <line x1="70" y1="152" x2="70" y2="133" stroke="#059669" stroke-width="3"/>
          <polygon points="70,129 65,137 75,137" fill="#059669"/>
          <text x="28" y="148" font-size="10" font-weight="800" fill="#059669">RAy=30</text>
          <line x1="290" y1="152" x2="290" y2="133" stroke="#059669" stroke-width="3"/>
          <polygon points="290,129 285,137 295,137" fill="#059669"/>
          <text x="300" y="148" font-size="10" font-weight="800" fill="#059669">RBy=30</text>
          <!-- Angle 45 deg -->
          <text x="102" y="112" font-size="10" font-weight="800" fill="#64748b">45°</text>
          <!-- Member Force Badges -->
          <rect x="78" y="56" width="66" height="18" rx="9" fill="#dc2626"/>
          <text x="111" y="68" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">-42.4 壓</text>
          <rect x="148" y="124" width="64" height="18" rx="9" fill="#2563eb"/>
          <text x="180" y="136" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">+30 拉</text>
          <!-- Nodes -->
          <circle cx="70" cy="120" r="9" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
          <text x="70" y="124" text-anchor="middle" font-size="9.5" font-weight="800">A</text>
          <circle cx="290" cy="120" r="9" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
          <text x="290" y="124" text-anchor="middle" font-size="9.5" font-weight="800">B</text>
          <circle cx="180" cy="38" r="9" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
          <text x="180" y="42" text-anchor="middle" font-size="9.5" font-weight="800">C</text>
        </svg>
      `,
      body: `
        <div class="tut-points">
          <div class="tut-point"><strong>Step 1 算支承反力：</strong>對稱外力 60 kN 往下 → 左右支承各分攤一半 <code>RAy = RBy = 30 kN</code>。</div>
          <div class="tut-point"><strong>Step 2 挑只有 2 根未知桿的節點 A 列平衡：</strong><br>
            • <code>ΣFy = 0</code>：<code>30 + F(AC)·sin45° = 0</code> → <code>F(AC) = -42.4 kN</code>（<strong>負＝壓力 🔴</strong>）<br>
            • <code>ΣFx = 0</code>：<code>F(AB) + F(AC)·cos45° = 0</code> → <code>F(AB) = +30 kN</code>（<strong>正＝拉力 🔵</strong>）
          </div>
          <div class="tut-point highlight-sky"><strong>快速心算口訣：</strong>重物向下壓橋時，<strong>上弦桿受壓 🔴、下弦桿受拉 🔵</strong>；看到 X 交叉斜撐代表「超靜定冗餘」，通常可安全二選一抽掉一根！</div>
        </div>
      `
    },
    {
      badge: '教學 4 / 4｜派對規則與互動測驗',
      title: '牛刀小試：點擊下圖中的「零力桿件」！',
      svg: `
        <svg viewBox="0 0 360 142" class="tut-svg" id="tut-quiz-svg">
          <rect width="360" height="142" rx="12" fill="#f8fafc"/>
          <!-- Mini Bridge A(50,110) - B(180,110) - C(310,110), Top D(180,32) -->
          <line x1="50" y1="110" x2="180" y2="110" stroke="#475569" stroke-width="8" stroke-linecap="round" class="quiz-bar" data-bar="AB"/>
          <line x1="180" y1="110" x2="310" y2="110" stroke="#475569" stroke-width="8" stroke-linecap="round" class="quiz-bar" data-bar="BC"/>
          <line x1="50" y1="110" x2="180" y2="32" stroke="#475569" stroke-width="8" stroke-linecap="round" class="quiz-bar" data-bar="AD"/>
          <line x1="310" y1="110" x2="180" y2="32" stroke="#475569" stroke-width="8" stroke-linecap="round" class="quiz-bar" data-bar="CD"/>
          <!-- Zero-force vertical B-D! -->
          <line x1="180" y1="110" x2="180" y2="32" stroke="#475569" stroke-width="9" stroke-linecap="round" class="quiz-bar" data-bar="BD"/>
          <!-- Load at D -->
          <line x1="180" y1="4" x2="180" y2="21" stroke="#dc2626" stroke-width="3"/>
          <polygon points="180,25 175,16 185,16" fill="#dc2626"/>
          <text x="218" y="16" font-size="10.5" font-weight="800" fill="#dc2626">80 kN ↓</text>
          <!-- Nodes -->
          <circle cx="50" cy="110" r="9" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
          <text x="50" y="114" text-anchor="middle" font-size="9.5" font-weight="800">A</text>
          <circle cx="180" cy="110" r="9" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
          <text x="180" y="114" text-anchor="middle" font-size="9.5" font-weight="800">B</text>
          <circle cx="310" cy="110" r="9" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
          <text x="310" y="114" text-anchor="middle" font-size="9.5" font-weight="800">C</text>
          <circle cx="180" cy="32" r="9" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
          <text x="180" y="36" text-anchor="middle" font-size="9.5" font-weight="800">D</text>
          <text x="196" y="76" font-size="10" font-weight="800" fill="#64748b">B-D</text>
        </svg>
      `,
      body: `
        <div id="tut-quiz-feedback" class="tut-quiz-msg">👆 提示：節點 B 沒有外力，試著點擊上圖中受力為 0 kN 的桿件！</div>
        <div class="tut-points" style="margin-top:8px;">
          <div class="tut-point"><strong>計分與懲罰：</strong>零力桿 <strong>+150</strong>・硬抽承重桿沒垮 <strong>+130</strong>・抽垮 <strong>-80 並親筆簽寫悔過書</strong>！</div>
          <div class="tut-point"><strong>兩大救命道具（全場各 1 次）：</strong><strong>🔍 掃描鏡</strong>偷看 4.5 秒應力透視、<strong>⏭️ 甩鍋反轉卡</strong>直接跳過並反轉順序！</div>
        </div>
      `
    }
  ];

  let currentIdx = 0;

  function open(startIdx = 0) {
    currentIdx = Math.max(0, Math.min(SLIDES.length - 1, startIdx));
    render();
    document.getElementById('tutorial-modal').classList.remove('hidden');
  }

  function close() {
    localStorage.setItem('truss_jenga_seen_tutorial', '1');
    document.getElementById('tutorial-modal').classList.add('hidden');
  }

  function render() {
    const s = SLIDES[currentIdx];
    document.getElementById('tut-badge').textContent = s.badge;
    document.getElementById('tut-title').textContent = s.title;
    document.getElementById('tut-visual').innerHTML = s.svg;
    document.getElementById('tut-body').innerHTML = s.body;

    // Dots
    document.getElementById('tut-dots').innerHTML = SLIDES.map((_, i) =>
      `<span class="tut-dot ${i === currentIdx ? 'active' : ''}" data-dot="${i}"></span>`
    ).join('');
    document.querySelectorAll('[data-dot]').forEach((d) => {
      d.addEventListener('click', () => {
        currentIdx = parseInt(d.dataset.dot, 10);
        if (window.SoundFX) window.SoundFX.click();
        render();
      });
    });

    const prevBtn = document.getElementById('btn-tut-prev');
    const nextBtn = document.getElementById('btn-tut-next');
    prevBtn.disabled = currentIdx === 0;
    nextBtn.textContent = currentIdx === SLIDES.length - 1 ? '🚀 懂了，馬上開拆！' : '下一步 →';

    // Interactive quiz binding on Slide 4
    const quizSvg = document.getElementById('tut-quiz-svg');
    if (quizSvg) {
      quizSvg.querySelectorAll('.quiz-bar').forEach((bar) => {
        bar.style.cursor = 'pointer';
        bar.addEventListener('click', () => {
          const id = bar.getAttribute('data-bar');
          const fb = document.getElementById('tut-quiz-feedback');
          quizSvg.querySelectorAll('.quiz-bar').forEach((b) => b.setAttribute('stroke', '#475569'));
          if (id === 'BD') {
            bar.setAttribute('stroke', '#10b981');
            bar.setAttribute('stroke-dasharray', '8 6');
            fb.className = 'tut-quiz-msg correct';
            fb.textContent = '🎉 答對了！節點 B 是無外力的三桿 T 字節點，所以 B-D 就是 0 kN 零力桿（+150 分）！';
            if (window.SoundFX) window.SoundFX.pullZero();
          } else {
            bar.setAttribute('stroke', '#dc2626');
            fb.className = 'tut-quiz-msg wrong';
            fb.textContent = `💥 哎呀！${id} 是主要承重桿，抽掉整座橋會垮！再看看無外力的節點 B！`;
            if (window.SoundFX) window.SoundFX.creak();
          }
        });
      });
    }
  }

  function init() {
    document.getElementById('btn-close-tutorial').addEventListener('click', () => {
      if (window.SoundFX) window.SoundFX.click();
      close();
    });
    document.getElementById('btn-tut-prev').addEventListener('click', () => {
      if (currentIdx > 0) {
        currentIdx--;
        if (window.SoundFX) window.SoundFX.click();
        render();
      }
    });
    document.getElementById('btn-tut-next').addEventListener('click', () => {
      if (window.SoundFX) window.SoundFX.click();
      if (currentIdx < SLIDES.length - 1) {
        currentIdx++;
        render();
      } else {
        close();
      }
    });
  }

  return { init, open, close };
})();

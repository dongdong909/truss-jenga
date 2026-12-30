/**
 * Verified Engineering Mechanics Truss Levels (6 Built-in Stages + Custom Level Storage/Sharing),
 * Mechanics Encyclopedia & Confession Templates.
 * All coordinates in meters (+x right, +y up). Forces in kN (+fx right, +fy up).
 */
(function (global) {
  'use strict';

  const CUSTOM_STORAGE_KEY = 'truss_jenga_custom_levels_v1';

  const LEVELS = [
    // =========================================================================
    // STAGE 1: 跨河華倫桁架橋
    // =========================================================================
    {
      id: 'stage-1-warren',
      round: 1,
      title: '第 1 關｜跨河華倫大橋',
      subtitle: '零力桿入門：揪出沒受力的「摸魚桿件」！',
      difficulty: '★☆☆ 入門暖身',
      chapters: ['Ch.4 靜力平衡', 'Ch.7 支撐約束', 'Ch.9 零力桿法則'],
      theme: 'bridge',
      briefing: '橋中央有兩輛重卡（各 50 kN），但橋體藏了多根「零力桿件」和雙斜撐冗餘桿！觀察沒受外力的節點，找出能無痛抽掉的摸魚桿！',
      lessonTitle: '零力桿件（Zero-Force Member）兩大黃金法則',
      lessonText: '①【兩桿無載節點】：無外力、無支撐的節點若只連著兩根不共線桿件，這兩根必為零力桿！②【三桿 T 字無載節點】：無外力節點連著三根桿件且其中兩根共線，第三根側邊桿必為零力桿！',
      nodes: [
        { id: 'A', x: 0,  y: 0, support: 'pin',      fx: 0, fy: 0 },
        { id: 'B', x: 2,  y: 0, support: null,       fx: 0, fy: 0 },
        { id: 'C', x: 4,  y: 0, support: null,       fx: 0, fy: -50 },
        { id: 'D', x: 6,  y: 0, support: null,       fx: 0, fy: -50 },
        { id: 'E', x: 8,  y: 0, support: null,       fx: 0, fy: 0 },
        { id: 'F', x: 10, y: 0, support: 'roller_x', fx: 0, fy: 0 },
        { id: 'G', x: 0,  y: 2, support: null, fx: 0, fy: 0 },
        { id: 'H', x: 2,  y: 2, support: null, fx: 0, fy: 0 },
        { id: 'I', x: 4,  y: 2, support: null, fx: 0, fy: 0 },
        { id: 'J', x: 6,  y: 2, support: null, fx: 0, fy: 0 },
        { id: 'K', x: 8,  y: 2, support: null, fx: 0, fy: 0 },
        { id: 'L', x: 10, y: 2, support: null, fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 160, buckleK: 1400 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 160, buckleK: 1400 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 180, buckleK: 1600 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 160, buckleK: 1400 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 160, buckleK: 1400 },
        { id: 'G-H', n1: 'G', n2: 'H', tMax: 140, buckleK: 1200 },
        { id: 'H-I', n1: 'H', n2: 'I', tMax: 170, buckleK: 1500 },
        { id: 'I-J', n1: 'I', n2: 'J', tMax: 180, buckleK: 1600 },
        { id: 'J-K', n1: 'J', n2: 'K', tMax: 170, buckleK: 1500 },
        { id: 'K-L', n1: 'K', n2: 'L', tMax: 140, buckleK: 1200 },
        { id: 'A-G', n1: 'A', n2: 'G', tMax: 140, buckleK: 1200 },
        { id: 'B-H', n1: 'B', n2: 'H', tMax: 140, buckleK: 1200 },
        { id: 'C-I', n1: 'C', n2: 'I', tMax: 140, buckleK: 1200 },
        { id: 'D-J', n1: 'D', n2: 'J', tMax: 140, buckleK: 1200 },
        { id: 'E-K', n1: 'E', n2: 'K', tMax: 140, buckleK: 1200 },
        { id: 'F-L', n1: 'F', n2: 'L', tMax: 140, buckleK: 1200 },
        { id: 'A-H', n1: 'A', n2: 'H', tMax: 160, buckleK: 1500 },
        { id: 'H-C', n1: 'H', n2: 'C', tMax: 160, buckleK: 1500 },
        { id: 'C-J', n1: 'C', n2: 'J', tMax: 140, buckleK: 1300 },
        { id: 'D-I', n1: 'D', n2: 'I', tMax: 140, buckleK: 1300 },
        { id: 'D-K', n1: 'D', n2: 'K', tMax: 160, buckleK: 1500 },
        { id: 'K-F', n1: 'K', n2: 'F', tMax: 160, buckleK: 1500 }
      ]
    },

    // =========================================================================
    // STAGE 2: 強風 X 型鋼骨電塔
    // =========================================================================
    {
      id: 'stage-2-tower',
      round: 2,
      title: '第 2 關｜強風 X 型鋼骨電塔',
      subtitle: '超靜定心理戰：抽掉一根 X 斜撐，另一根瞬間緊繃！',
      difficulty: '★★☆ 中級緊張',
      chapters: ['Ch.2 向量分解', 'Ch.9 超靜定桁架', 'Ch.11 拉壓互補'],
      theme: 'tower',
      briefing: '電塔承受頂部設備重與強勁側風！兩側無載重天線架藏有零力桿，塔身的 X 交叉斜撐也能「二選一」抽掉一根，但抽完後另一根受力會暴增！',
      lessonTitle: '超靜定結構（Statically Indeterminate）與力路徑轉移',
      lessonText: '當一個矩形格內同時有兩根交叉斜撐（X-Bracing），就屬於「超靜定冗餘結構」：抽掉其中一根斜撐不會立刻垮掉，但原本兩人分攤的剪力會全部灌進剩下的那根斜撐！',
      nodes: [
        { id: 'A', x: 0,    y: 0, support: 'pin',      fx: 0,  fy: 0 },
        { id: 'B', x: 4,    y: 0, support: 'roller_x', fx: 0,  fy: 0 },
        { id: 'C', x: 0.4,  y: 2, support: null, fx: 0,  fy: 0 },
        { id: 'D', x: 3.6,  y: 2, support: null, fx: 0,  fy: 0 },
        { id: 'E', x: 0.8,  y: 4, support: null, fx: 15, fy: 0 },
        { id: 'F', x: 3.2,  y: 4, support: null, fx: 0,  fy: 0 },
        { id: 'G', x: 1.2,  y: 6, support: null, fx: 25, fy: -45 },
        { id: 'H', x: 2.8,  y: 6, support: null, fx: 0,  fy: -30 },
        { id: 'L', x: -1.4, y: 3.2, support: null, fx: 0, fy: 0 },
        { id: 'R', x: 5.4,  y: 3.2, support: null, fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 150, buckleK: 2200 },
        { id: 'A-C', n1: 'A', n2: 'C', tMax: 170, buckleK: 1500 },
        { id: 'B-D', n1: 'B', n2: 'D', tMax: 170, buckleK: 1500 },
        { id: 'C-E', n1: 'C', n2: 'E', tMax: 160, buckleK: 1400 },
        { id: 'D-F', n1: 'D', n2: 'F', tMax: 160, buckleK: 1400 },
        { id: 'E-G', n1: 'E', n2: 'G', tMax: 150, buckleK: 1300 },
        { id: 'F-H', n1: 'F', n2: 'H', tMax: 150, buckleK: 1300 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 140, buckleK: 1600 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 140, buckleK: 1300 },
        { id: 'G-H', n1: 'G', n2: 'H', tMax: 140, buckleK: 1100 },
        { id: 'A-D', n1: 'A', n2: 'D', tMax: 140, buckleK: 2200 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 140, buckleK: 2200 },
        { id: 'C-F', n1: 'C', n2: 'F', tMax: 135, buckleK: 1900 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 135, buckleK: 1900 },
        { id: 'E-H', n1: 'E', n2: 'H', tMax: 130, buckleK: 1600 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 130, buckleK: 1600 },
        { id: 'C-L', n1: 'C', n2: 'L', tMax: 100, buckleK: 900 },
        { id: 'E-L', n1: 'E', n2: 'L', tMax: 100, buckleK: 900 },
        { id: 'D-R', n1: 'D', n2: 'R', tMax: 100, buckleK: 900 },
        { id: 'F-R', n1: 'F', n2: 'R', tMax: 100, buckleK: 900 }
      ]
    },

    // =========================================================================
    // STAGE 3: 港口極限懸臂吊車
    // =========================================================================
    {
      id: 'stage-3-crane',
      round: 3,
      title: '第 3 關｜港口極限懸臂吊車',
      subtitle: '分清「真零力桿」與「防挫屈保命桿」！',
      difficulty: '★★★ 高手對決',
      chapters: ['Ch.5 力偶矩', 'Ch.9 懸臂桁架', 'Ch.13 歐拉挫屈'],
      theme: 'crane',
      briefing: '懸臂吊車右端吊起 42 kN 貨櫃，上部受拉、下部受壓！小心：幫「受壓下弦桿」撐腰的垂直桿一旦抽掉，會害受壓桿有效長度加倍直接折彎！',
      lessonTitle: '為什麼工程師有時故意保留「零力桿」？',
      lessonText: '受壓桿件的臨界挫屈載重與長度平方成反比（P_cr ∝ 1/L²）。抽掉受壓弦桿中段的零力支撐桿後，受壓桿有效長度瞬間變 2 倍、抗壓強度暴跌剩 1/4！',
      nodes: [
        { id: 'A', x: 0,    y: 0,    support: 'roller_y', fx: 0, fy: 0 },
        { id: 'B', x: 0,    y: 2.5,  support: 'pin',      fx: 0, fy: 0 },
        { id: 'C', x: 2.5,  y: 0,    support: null, fx: 0, fy: 0 },
        { id: 'D', x: 5.0,  y: 0,    support: null, fx: 0, fy: 0 },
        { id: 'E', x: 7.5,  y: 0,    support: null, fx: 0, fy: -42 },
        { id: 'F', x: 2.5,  y: 2.5,  support: null, fx: 0, fy: 0 },
        { id: 'G', x: 5.0,  y: 1.8,  support: null, fx: 0, fy: 0 },
        { id: 'H', x: 2.5,  y: 3.9,  support: null, fx: 0, fy: 0 },
        { id: 'T', x: -1.1, y: 1.25, support: null, fx: 0, fy: 0 },
        { id: 'P', x: 8.8,  y: 1.1,  support: null, fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 150, buckleK: 1500 },
        { id: 'A-C', n1: 'A', n2: 'C', tMax: 220, buckleK: 1450 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 210, buckleK: 1450 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 180, buckleK: 1300 },
        { id: 'B-F', n1: 'B', n2: 'F', tMax: 220, buckleK: 1600 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 190, buckleK: 1500 },
        { id: 'G-E', n1: 'G', n2: 'E', tMax: 180, buckleK: 1500 },
        { id: 'C-F', n1: 'C', n2: 'F', tMax: 140, buckleK: 1400 },
        { id: 'D-G', n1: 'D', n2: 'G', tMax: 140, buckleK: 1400 },
        { id: 'A-F', n1: 'A', n2: 'F', tMax: 150, buckleK: 1800 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 150, buckleK: 1800 },
        { id: 'C-G', n1: 'C', n2: 'G', tMax: 145, buckleK: 1700 },
        { id: 'F-D', n1: 'F', n2: 'D', tMax: 145, buckleK: 1700 },
        { id: 'B-H', n1: 'B', n2: 'H', tMax: 100, buckleK: 900 },
        { id: 'F-H', n1: 'F', n2: 'H', tMax: 100, buckleK: 900 },
        { id: 'A-T', n1: 'A', n2: 'T', tMax: 100, buckleK: 900 },
        { id: 'B-T', n1: 'B', n2: 'T', tMax: 100, buckleK: 900 },
        { id: 'G-P', n1: 'G', n2: 'P', tMax: 100, buckleK: 900 },
        { id: 'E-P', n1: 'E', n2: 'P', tMax: 100, buckleK: 900 }
      ]
    },

    // =========================================================================
    // STAGE 4: 山形體育館屋頂桁架 (NEW!)
    // =========================================================================
    {
      id: 'stage-4-roof',
      round: 4,
      title: '第 4 關｜體育館山形屋頂桁架',
      subtitle: '豪式屋架：屋簷裝飾桿與底部 T 字節點都是寶！',
      difficulty: '★★☆ 經典屋架',
      chapters: ['Ch.9 屋頂桁架', 'Ch.9 零力桿雙法則', 'Ch.2 斜向風壓'],
      theme: 'roof',
      briefing: '體育館大跨距屋頂承受積雪與斜風！左右兩側屋簷、下弦無載 T 字節點都藏有零力桿，中央拉桿 F-H 與中柱 C-G 也暗藏超靜定玄機！',
      lessonTitle: '屋頂桁架（Roof Truss）的拉壓分工',
      lessonText: '傳統山形屋架的上坡斜椽主要受壓、水平下弦拉桿主要受拉，避免屋頂向外撐開。左右突出的無載屋簷角屬於「兩桿無載節點」，抽掉完全不影響主結構！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'pin',      fx: 0,  fy: 0 },
        { id: 'B', x: 2.5,  y: 0,   support: null,       fx: 0,  fy: 0 },   // Unloaded T-joint!
        { id: 'C', x: 5.0,  y: 0,   support: null,       fx: 0,  fy: 0 },
        { id: 'D', x: 7.5,  y: 0,   support: null,       fx: 0,  fy: 0 },   // Unloaded T-joint!
        { id: 'E', x: 10.0, y: 0,   support: 'roller_x', fx: 0,  fy: 0 },
        { id: 'F', x: 2.5,  y: 1.8, support: null,       fx: 12, fy: -32 },
        { id: 'G', x: 5.0,  y: 3.4, support: null,       fx: 0,  fy: -46 },
        { id: 'H', x: 7.5,  y: 1.8, support: null,       fx: 0,  fy: -32 },
        { id: 'L', x: -1.3, y: 0.9, support: null,       fx: 0,  fy: 0 },   // Unloaded left eave!
        { id: 'R', x: 11.3, y: 0.9, support: null,       fx: 0,  fy: 0 }    // Unloaded right eave!
      ],
      members: [
        // Bottom chord (tension)
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 180, buckleK: 1600 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 180, buckleK: 1600 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 180, buckleK: 1600 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 180, buckleK: 1600 },
        // Top rafters (compression)
        { id: 'A-F', n1: 'A', n2: 'F', tMax: 200, buckleK: 2200 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 200, buckleK: 2200 },
        { id: 'G-H', n1: 'G', n2: 'H', tMax: 200, buckleK: 2200 },
        { id: 'H-E', n1: 'H', n2: 'E', tMax: 200, buckleK: 2200 },
        // Webs (B-F and D-H are Case 2 zero-force! F-H is redundant collar tie!)
        { id: 'B-F', n1: 'B', n2: 'F', tMax: 130, buckleK: 1100 },
        { id: 'D-H', n1: 'D', n2: 'H', tMax: 130, buckleK: 1100 },
        { id: 'F-C', n1: 'F', n2: 'C', tMax: 160, buckleK: 1800 },
        { id: 'H-C', n1: 'H', n2: 'C', tMax: 160, buckleK: 1800 },
        { id: 'C-G', n1: 'C', n2: 'G', tMax: 160, buckleK: 1800 },
        { id: 'F-H', n1: 'F', n2: 'H', tMax: 160, buckleK: 2600 },
        // Unloaded roof eaves (4 Case 1 zero-force bars!)
        { id: 'A-L', n1: 'A', n2: 'L', tMax: 100, buckleK: 900 },
        { id: 'F-L', n1: 'F', n2: 'L', tMax: 100, buckleK: 900 },
        { id: 'E-R', n1: 'E', n2: 'R', tMax: 100, buckleK: 900 },
        { id: 'H-R', n1: 'H', n2: 'R', tMax: 100, buckleK: 900 }
      ]
    },

    // =========================================================================
    // STAGE 5: 雙跨連續鋼骨大橋 (NEW!)
    // =========================================================================
    {
      id: 'stage-5-double-span',
      round: 5,
      title: '第 5 關｜雙跨連續鋼骨大橋',
      subtitle: '三支承外超靜定！中央橋墩附近藏有大量可拆桿件！',
      difficulty: '★★★ 超長續航',
      chapters: ['Ch.8 外超靜定支承', 'Ch.9 連續桁架', 'Ch.11 負彎矩區'],
      theme: 'bridge',
      briefing: '擁有左、中、右三座橋墩的雙跨連續大橋！兩側橋塔裝飾架、無載 T 字節點與中墩 X 斜撐讓可拆桿數破紀錄，適合 5 人拉鋸激戰！',
      lessonTitle: '三支承連續橋（Continuous Truss）的反力分攤',
      lessonText: '當橋梁中間多了一座滾軸橋墩（D 點），總反力數達到 4 個（外超靜定），跨中下沉與內力大幅降低！但注意中央橋墩上方變成「負彎矩區」，上弦桿會反轉成受拉！',
      nodes: [
        { id: 'A', x: 0,  y: 0,   support: 'pin',      fx: 0, fy: 0 },
        { id: 'B', x: 2,  y: 0,   support: null,       fx: 0, fy: 0 },   // Unloaded T-joint
        { id: 'C', x: 4,  y: 0,   support: null,       fx: 0, fy: -55 }, // Left span load
        { id: 'D', x: 6,  y: 0,   support: 'roller_x', fx: 0, fy: 0 },   // Center pier!
        { id: 'E', x: 8,  y: 0,   support: null,       fx: 0, fy: -55 }, // Right span load
        { id: 'F', x: 10, y: 0,   support: null,       fx: 0, fy: 0 },   // Unloaded T-joint
        { id: 'G', x: 12, y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'P', x: 0,  y: 2.2, support: null,       fx: 0, fy: 0 },   // Left finial (Case 1)
        { id: 'H', x: 2,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'I', x: 4,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'J', x: 6,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'K', x: 8,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'L', x: 10, y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'Q', x: 12, y: 2.2, support: null,       fx: 0, fy: 0 }    // Right finial (Case 1)
      ],
      members: [
        // Bottom chord
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 160, buckleK: 1500 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 160, buckleK: 1500 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 180, buckleK: 1600 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 180, buckleK: 1600 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 160, buckleK: 1500 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 160, buckleK: 1500 },
        // Top chord
        { id: 'P-H', n1: 'P', n2: 'H', tMax: 130, buckleK: 1100 },
        { id: 'H-I', n1: 'H', n2: 'I', tMax: 170, buckleK: 1500 },
        { id: 'I-J', n1: 'I', n2: 'J', tMax: 170, buckleK: 1500 },
        { id: 'J-K', n1: 'J', n2: 'K', tMax: 170, buckleK: 1500 },
        { id: 'K-L', n1: 'K', n2: 'L', tMax: 170, buckleK: 1500 },
        { id: 'L-Q', n1: 'L', n2: 'Q', tMax: 130, buckleK: 1100 },
        // Verticals
        { id: 'A-P', n1: 'A', n2: 'P', tMax: 130, buckleK: 1100 },
        { id: 'B-H', n1: 'B', n2: 'H', tMax: 130, buckleK: 1100 },
        { id: 'C-I', n1: 'C', n2: 'I', tMax: 150, buckleK: 1400 },
        { id: 'D-J', n1: 'D', n2: 'J', tMax: 170, buckleK: 1600 },
        { id: 'E-K', n1: 'E', n2: 'K', tMax: 150, buckleK: 1400 },
        { id: 'F-L', n1: 'F', n2: 'L', tMax: 130, buckleK: 1100 },
        { id: 'G-Q', n1: 'G', n2: 'Q', tMax: 130, buckleK: 1100 },
        // Diagonals (X-bracing around center pier!)
        { id: 'A-H', n1: 'A', n2: 'H', tMax: 160, buckleK: 1500 },
        { id: 'H-C', n1: 'H', n2: 'C', tMax: 160, buckleK: 1500 },
        { id: 'C-J', n1: 'C', n2: 'J', tMax: 160, buckleK: 1500 },
        { id: 'D-I', n1: 'D', n2: 'I', tMax: 160, buckleK: 1500 },
        { id: 'D-K', n1: 'D', n2: 'K', tMax: 160, buckleK: 1500 },
        { id: 'E-J', n1: 'E', n2: 'J', tMax: 160, buckleK: 1500 },
        { id: 'E-L', n1: 'E', n2: 'L', tMax: 160, buckleK: 1500 },
        { id: 'L-G', n1: 'L', n2: 'G', tMax: 160, buckleK: 1500 }
      ]
    },

    // =========================================================================
    // STAGE 6: 巨型懸臂觀景雷達塔 (NEW! GRAND FINALE)
    // =========================================================================
    {
      id: 'stage-6-observatory',
      round: 6,
      title: '第 6 關｜懸臂觀景雷達塔',
      subtitle: '終極大魔王：側風＋偏心懸臂觀景台＋多層 X 斜撐！',
      difficulty: '★★★ 終極魔王',
      chapters: ['Ch.5 偏心力矩', 'Ch.9 複合桁架', 'Ch.13 雙腳錨固'],
      theme: 'tower',
      briefing: '塔頂向右伸出懸臂觀景台（承重 40 kN）又遭側風吹襲！雙腳 Pin 固定，周圍掛了三組無載雷達架（共 6 根零力桿），塔身則是滿滿的 X 斜撐心理博弈！',
      lessonTitle: '偏心懸臂＋側風的雙重傾覆力矩',
      lessonText: '向右的側風與右側觀景台同時產生順時針傾覆力矩，讓左塔柱被猛力向上拉扯、右塔柱被狠狠壓縮！此時左側地基必須用 Pin 錨固抗拔，不能只放滾軸！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'B', x: 3.5,  y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'C', x: 0,    y: 2,   support: null,  fx: 0,  fy: 0 },
        { id: 'D', x: 3.5,  y: 2,   support: null,  fx: 0,  fy: 0 },
        { id: 'E', x: 0,    y: 4,   support: null,  fx: 18, fy: 0 },
        { id: 'F', x: 3.5,  y: 4,   support: null,  fx: 0,  fy: 0 },
        { id: 'G', x: 0,    y: 6,   support: null,  fx: 22, fy: 0 },
        { id: 'H', x: 3.5,  y: 6,   support: null,  fx: 0,  fy: -30 },
        // Overhanging observation deck
        { id: 'M', x: 6.0,  y: 4,   support: null,  fx: 0,  fy: 0 },
        { id: 'N', x: 6.0,  y: 6,   support: null,  fx: 0,  fy: -38 },
        // 3 Unloaded radar / dish tips (6 Case 1 zero-force bars!)
        { id: 'T', x: 1.75, y: 7.5, support: null,  fx: 0,  fy: 0 },
        { id: 'S', x: -1.4, y: 3.0, support: null,  fx: 0,  fy: 0 },
        { id: 'K', x: 7.4,  y: 5.0, support: null,  fx: 0,  fy: 0 }
      ],
      members: [
        // Main columns
        { id: 'A-C', n1: 'A', n2: 'C', tMax: 210, buckleK: 2000 },
        { id: 'B-D', n1: 'B', n2: 'D', tMax: 220, buckleK: 2100 },
        { id: 'C-E', n1: 'C', n2: 'E', tMax: 190, buckleK: 1800 },
        { id: 'D-F', n1: 'D', n2: 'F', tMax: 210, buckleK: 1900 },
        { id: 'E-G', n1: 'E', n2: 'G', tMax: 170, buckleK: 1600 },
        { id: 'F-H', n1: 'F', n2: 'H', tMax: 190, buckleK: 1800 },
        // Horizontals
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 160, buckleK: 2000 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 170, buckleK: 2000 },
        { id: 'G-H', n1: 'G', n2: 'H', tMax: 170, buckleK: 2000 },
        // X-Bracing shaft bays
        { id: 'A-D', n1: 'A', n2: 'D', tMax: 160, buckleK: 2200 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 160, buckleK: 2200 },
        { id: 'C-F', n1: 'C', n2: 'F', tMax: 160, buckleK: 2200 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 160, buckleK: 2200 },
        { id: 'E-H', n1: 'E', n2: 'H', tMax: 160, buckleK: 2200 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 160, buckleK: 2200 },
        // Overhanging cantilever deck (X-braced!)
        { id: 'F-M', n1: 'F', n2: 'M', tMax: 180, buckleK: 1800 },
        { id: 'H-N', n1: 'H', n2: 'N', tMax: 180, buckleK: 1800 },
        { id: 'M-N', n1: 'M', n2: 'N', tMax: 150, buckleK: 1500 },
        { id: 'F-N', n1: 'F', n2: 'N', tMax: 160, buckleK: 1800 },
        { id: 'M-H', n1: 'M', n2: 'H', tMax: 160, buckleK: 1800 },
        // Unloaded radar spikes (6 Zero-Force Members!)
        { id: 'G-T', n1: 'G', n2: 'T', tMax: 100, buckleK: 900 },
        { id: 'H-T', n1: 'H', n2: 'T', tMax: 100, buckleK: 900 },
        { id: 'C-S', n1: 'C', n2: 'S', tMax: 100, buckleK: 900 },
        { id: 'E-S', n1: 'E', n2: 'S', tMax: 100, buckleK: 900 },
        { id: 'M-K', n1: 'M', n2: 'K', tMax: 100, buckleK: 900 },
        { id: 'N-K', n1: 'N', n2: 'K', tMax: 100, buckleK: 900 }
      ]
    },

    // =========================================================================
    // STAGE 7: 斜張鋼索跨海橋 (NEW! Features I-Beam + Tension-Only Cables + Bamboo)
    // =========================================================================
    {
      id: 'stage-7-cable-bridge',
      round: 7,
      title: '第 7 關｜斜張鋼索跨海大橋',
      subtitle: '多材質實戰：高張力鋼索只受拉、竹籤桿一壓就彎！',
      difficulty: '★★★ 材質專精',
      chapters: ['Ch.11 纜繩只受拉', 'Ch.13 工字鋼慣性矩', 'Ch.9 複合斜張橋'],
      theme: 'bridge',
      briefing: '主橋塔由粗壯工字鋼構成，兩側斜張「鋼索」只能受拉不能受壓！橋體還混入細長竹籤桿與塔頂無載零力架，抽錯可能讓鋼索鬆弛失效！',
      lessonTitle: '鋼索（Cable）只受拉特性與工字鋼分工',
      lessonText: '鋼索極輕且抗拉超強，但只要內力轉為壓力就會立刻鬆弛下垂（軸力變 0 kN）！因此斜張橋會用「工字鋼」扛壓、用「鋼索」扛拉，各司其職！',
      nodes: [
        { id: 'A', x: 0,  y: 0,   support: 'pin',      fx: 0, fy: 0 },
        { id: 'B', x: 2.5,y: 0,   support: null,       fx: 0, fy: -40 },
        { id: 'C', x: 5.0,y: 0,   support: 'roller_x', fx: 0, fy: 0 },   // Center pylon base
        { id: 'D', x: 7.5,y: 0,   support: null,       fx: 0, fy: -40 },
        { id: 'E', x: 10, y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'F', x: 2.5,y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'G', x: 5.0,y: 3.4, support: null,       fx: 0, fy: 0 },   // Pylon peak
        { id: 'H', x: 7.5,y: 2.2, support: null,       fx: 0, fy: 0 },
        // Unloaded decorative side fins & spire (Case 1 zero-force!)
        { id: 'L', x: 0,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'R', x: 10, y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'S', x: 5.0,y: 4.8, support: null,       fx: 0, fy: 0 }    // Unloaded spire!
      ],
      members: [
        // Heavy I-Beam deck & central pylon
        { id: 'A-B', n1: 'A', n2: 'B', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'B-C', n1: 'B', n2: 'C', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'C-D', n1: 'C', n2: 'D', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'D-E', n1: 'D', n2: 'E', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'C-G', n1: 'C', n2: 'G', material: 'ibeam', tMax: 270, buckleK: 3600 },
        // Tension-only Cables staying the deck from Pylon G!
        { id: 'G-B', n1: 'G', n2: 'B', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'G-D', n1: 'G', n2: 'D', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'G-F', n1: 'G', n2: 'F', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'G-H', n1: 'G', n2: 'H', material: 'cable', tMax: 210, buckleK: 0 },
        // Steel & Bamboo secondary truss members
        { id: 'A-F', n1: 'A', n2: 'F', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'E-H', n1: 'E', n2: 'H', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'B-F', n1: 'B', n2: 'F', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'D-H', n1: 'D', n2: 'H', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'F-C', n1: 'F', n2: 'C', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'H-C', n1: 'H', n2: 'C', material: 'steel', tMax: 165, buckleK: 1500 },
        // Unloaded zero-force side fins & top spire (6 zero-force!)
        { id: 'A-L', n1: 'A', n2: 'L', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'L-F', n1: 'L', n2: 'F', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'E-R', n1: 'E', n2: 'R', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'R-H', n1: 'R', n2: 'H', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'F-S', n1: 'F', n2: 'S', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'H-S', n1: 'H', n2: 'S', material: 'cable', tMax: 210, buckleK: 0 }
      ]
    },

    // =========================================================================
    // STAGE 8: 複合材質摩天巨塔 (NEW! GRAND FINALE WITH ALL 4 MATERIALS!)
    // =========================================================================
    {
      id: 'stage-8-hybrid-tower',
      round: 8,
      title: '第 8 關｜複合材質摩天巨塔',
      subtitle: '終極試煉：工字鋼主柱 × 交叉鋼索 × 竹籤撐桿 × 零力天線！',
      difficulty: '★★★ 終極試煉',
      chapters: ['Ch.9 零力桿', 'Ch.11 X鋼索鬆弛', 'Ch.13 歐拉挫屈'],
      theme: 'tower',
      briefing: '四種材質齊聚一堂！塔身 X 交叉處使用「高張力鋼索」——強風吹來時只有受拉那條在出力，另一條受壓鋼索已經鬆弛變成 0 kN，高手敢把它抽掉嗎？',
      lessonTitle: '交叉鋼索（Tension-Only X-Bracing）的隱藏零力秘密',
      lessonText: '當矩形格的兩條對角線都是鋼索時，側風只會拉緊其中一條，另一條因受壓而鬆弛變 0 kN！但若陣風反轉或外力改變，原本鬆弛的鋼索可能立刻成為救命關鍵！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'B', x: 4.0,  y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'C', x: 0.3,  y: 2.0, support: null,  fx: 0,  fy: 0 },
        { id: 'D', x: 3.7,  y: 2.0, support: null,  fx: 0,  fy: 0 },
        { id: 'E', x: 0.6,  y: 4.0, support: null,  fx: 18, fy: 0 },
        { id: 'F', x: 3.4,  y: 4.0, support: null,  fx: 0,  fy: 0 },
        { id: 'G', x: 0.9,  y: 6.0, support: null,  fx: 22, fy: -38 },
        { id: 'H', x: 3.1,  y: 6.0, support: null,  fx: 0,  fy: -38 },
        // Unloaded zero-force antenna wings & top mast
        { id: 'L', x: -1.2, y: 3.0, support: null,  fx: 0,  fy: 0 },
        { id: 'R', x: 5.2,  y: 3.0, support: null,  fx: 0,  fy: 0 },
        { id: 'T', x: 2.0,  y: 7.5, support: null,  fx: 0,  fy: 0 }
      ],
      members: [
        // Heavy I-Beam columns
        { id: 'A-C', n1: 'A', n2: 'C', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'B-D', n1: 'B', n2: 'D', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'C-E', n1: 'C', n2: 'E', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'D-F', n1: 'D', n2: 'F', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'E-G', n1: 'E', n2: 'G', material: 'steel', tMax: 180, buckleK: 1700 },
        { id: 'F-H', n1: 'F', n2: 'H', material: 'steel', tMax: 180, buckleK: 1700 },
        // Horizontals (mix steel & bamboo!)
        { id: 'C-D', n1: 'C', n2: 'D', material: 'steel', tMax: 165, buckleK: 1600 },
        { id: 'E-F', n1: 'E', n2: 'F', material: 'steel', tMax: 165, buckleK: 1600 },
        { id: 'G-H', n1: 'G', n2: 'H', material: 'bamboo', tMax: 120, buckleK: 520 },
        // Tension-only Cable X-bracing (one diagonal goes slack -> 0 kN!)
        { id: 'A-D', n1: 'A', n2: 'D', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'B-C', n1: 'B', n2: 'C', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'C-F', n1: 'C', n2: 'F', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'D-E', n1: 'D', n2: 'E', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'E-H', n1: 'E', n2: 'H', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'F-G', n1: 'F', n2: 'G', material: 'cable', tMax: 210, buckleK: 0 },
        // Unloaded zero-force wings & mast (6 zero-force!)
        { id: 'C-L', n1: 'C', n2: 'L', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'E-L', n1: 'E', n2: 'L', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'D-R', n1: 'D', n2: 'R', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'F-R', n1: 'F', n2: 'R', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'G-T', n1: 'G', n2: 'T', material: 'steel',  tMax: 150, buckleK: 1200 },
        { id: 'H-T', n1: 'H', n2: 'T', material: 'steel',  tMax: 150, buckleK: 1200 }
      ]
    }
  ];

  // ===================== CUSTOM LEVEL STORAGE & SHARING =====================
  function loadCustomLevels() {
    try {
      const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveCustomLevel(level) {
    const list = loadCustomLevels();
    const idx = list.findIndex((x) => x.id === level.id);
    if (idx >= 0) list[idx] = level;
    else list.unshift(level);
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(list));
    return list;
  }

  function deleteCustomLevel(id) {
    const list = loadCustomLevels().filter((x) => x.id !== id);
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(list));
    return list;
  }

  function encodeLevelForShare(level) {
    const compact = {
      t: level.title || '自定義桁架',
      th: level.theme || 'bridge',
      b: level.briefing || '玩家自創桁架挑戰！',
      n: level.nodes.map((n) => [n.id, +n.x.toFixed(2), +n.y.toFixed(2), n.support || '', n.fx || 0, n.fy || 0]),
      m: level.members.map((m) => [m.n1, m.n2, m.tMax || 160, m.buckleK !== undefined ? m.buckleK : 1500, m.material || 'steel'])
    };
    const json = JSON.stringify(compact);
    return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeLevelFromShare(code) {
    try {
      const padded = code.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((code.length + 3) % 4);
      const json = decodeURIComponent(escape(atob(padded)));
      const c = JSON.parse(json);
      if (!Array.isArray(c.n) || !Array.isArray(c.m)) return null;
      return {
        id: 'custom-' + Date.now(),
        isCustom: true,
        title: String(c.t || '分享自定義桁架').slice(0, 24),
        subtitle: '來自組員分享的自定義關卡！',
        theme: c.th || 'bridge',
        briefing: String(c.b || '找出這座自創桁架的零力桿與冗餘桿！'),
        lessonTitle: '自定義桁架結構復盤',
        lessonText: '透過自創桁架，你能親自設計零力桿陷阱與超靜定斜撐，觀察每一根桿件抽掉後的力路徑重分配！',
        nodes: c.n.map((x) => ({
          id: String(x[0]),
          x: Number(x[1]),
          y: Number(x[2]),
          support: x[3] || null,
          fx: Number(x[4]) || 0,
          fy: Number(x[5]) || 0
        })),
        members: c.m.map((x) => ({
          id: `${x[0]}-${x[1]}`,
          n1: String(x[0]),
          n2: String(x[1]),
          tMax: Number(x[2]) || 160,
          buckleK: x[3] !== undefined ? Number(x[3]) : 1500,
          material: x[4] || 'steel'
        }))
      };
    } catch (_) {
      return null;
    }
  }

  const CONFESSION_TEMPLATES = [
    '我承認我沒畫自由體圖（FBD）就憑感覺盲抽，害整座桁架在我手上原地垮台，下次一定先用節點法找零力桿！',
    '本人一時手癢以為這根桿件在摸魚，沒想到它居然扛著全場最重的力，在此向所有隊友與牛頓致上最深歉意！',
    '身為實習結構工程師，我誤將關鍵承重桿當成零力桿抽除，願罰背「兩桿無載必為零、三桿共線側為零」十遍！',
    '我看它長得最不順眼就抽了，結果整座橋折成平行四邊形掉進河裡……拜託教授別當我工程力學！',
    '我低估了歐拉挫屈與力路徑轉移的威力，保證下回合乖乖算完 ΣFx=0、ΣFy=0 再動手！'
  ];

  const MECHANICS_ENCYCLOPEDIA = [
    {
      ch: 'Ch.9 零力桿法則①',
      title: '兩桿無載節點（Two-Member Unloaded Joint）',
      desc: '若一個節點沒有外力也沒有支撐，且只連接「兩根不共線」的桿件，由 ΣFx=0 與 ΣFy=0 可立刻推出：這兩根桿件內力必定都是 0 kN！'
    },
    {
      ch: 'Ch.9 零力桿法則②',
      title: '三桿共線無載節點（T-Joint Rule）',
      desc: '若無外力、無支撐的節點連著三根桿件，其中兩根在同一直線上，則第三根（垂直或斜出那根）必為 0 kN 零力桿！但若共線弦桿受壓，抽掉可能引發挫屈！'
    },
    {
      ch: 'Ch.9 桁架穩定性',
      title: '靜定骨架 vs. 機構失穩（Mechanism）',
      desc: '三角形是最穩固的幾何單元。若把矩形格裡最後一根斜撐抽掉，桁架會退化成「四連桿機構」，失去抵抗剪力的能力，瞬間折疊倒塌！'
    },
    {
      ch: 'Ch.9 超靜定冗餘',
      title: 'X 交叉斜撐與力路徑重分配',
      desc: '一個方格放兩根交叉斜撐屬於「超靜定」：抽掉一根不會立刻垮，但原本分攤的內力會瞬間湧進剩下那根桿件，讓結構開始發抖預警！'
    },
    {
      ch: 'Ch.11 / Ch.13',
      title: '拉力斷裂（Rupture）vs. 壓力挫屈（Buckling）',
      desc: '細長桿件怕壓不怕拉！受壓桿在達到材料壓碎極限前，常會先彎曲失穩（歐拉挫屈 P_cr = π²EI/L²）。長度變 2 倍，抗壓極限只剩 1/4！'
    },
    {
      ch: 'Ch.4 / Ch.7',
      title: 'Pin（鉸支撐）與 Roller（滾軸支撐）',
      desc: '標準靜定橋梁一端用 Pin（限制水平與垂直移動）、另一端用 Roller（僅限制垂直移動），提供剛好的 3 個反力來平衡外力。'
    }
  ];

  global.TrussLevels = {
    LEVELS,
    CONFESSION_TEMPLATES,
    MECHANICS_ENCYCLOPEDIA,
    loadCustomLevels,
    saveCustomLevel,
    deleteCustomLevel,
    encodeLevelForShare,
    decodeLevelFromShare
  };
})(typeof window !== 'undefined' ? window : globalThis);

/**
 * Verified Engineering Mechanics Truss Question Bank (16 Built-in Stages: 5 Easy, 5 Medium, 6 Hard)
 * + Custom Level Storage/Sharing, Mechanics Encyclopedia & Confession Templates.
 * All coordinates in meters (+x right, +y up). Forces in kN (+fx right, +fy up).
 */
(function (global) {
  'use strict';

  const CUSTOM_STORAGE_KEY = 'truss_jenga_custom_levels_v1';

  const LEVELS = [
    // =========================================================================
    // 🟢 EASY TIER (5 Stages — first 4 are the fixed "4 關小試身手" beginner set!)
    // =========================================================================
    {
      id: 'stage-1-warren',
      tier: 'easy',
      title: '跨河華倫大橋',
      subtitle: '零力桿入門：揪出沒受力的「摸魚桿件」！',
      difficulty: '★☆☆ 簡單',
      chapters: ['Ch.4 靜力平衡', 'Ch.7 支撐約束', 'Ch.9 零力桿法則'],
      theme: 'bridge',
      briefing: '橋中央有兩輛重卡（各 50 kN），但橋體藏了多根「零力桿件」與雙斜撐冗餘桿！觀察沒受外力的節點，找出能無痛抽掉的摸魚桿！',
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

    {
      id: 'stage-4-roof',
      tier: 'easy',
      title: '體育館山形屋頂桁架',
      subtitle: '豪式屋架：屋簷裝飾桿與底部 T 字節點都是寶！',
      difficulty: '★☆☆ 簡單',
      chapters: ['Ch.9 屋頂桁架', 'Ch.9 零力桿雙法則', 'Ch.2 斜向風壓'],
      theme: 'roof',
      briefing: '體育館大跨距屋頂承受積雪與微風！左右兩側無載屋簷與下弦無載 T 字節點都藏有零力桿，中央拉桿 F-H 也暗藏玄機！',
      lessonTitle: '屋頂桁架（Roof Truss）的拉壓分工',
      lessonText: '傳統山形屋架的上坡斜椽主要受壓、水平下弦拉桿主要受拉，避免屋頂向外撐開。左右突出的無載屋簷角屬於「兩桿無載節點」，抽掉完全不影響主結構！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'pin',      fx: 0,  fy: 0 },
        { id: 'B', x: 2.5,  y: 0,   support: null,       fx: 0,  fy: 0 },
        { id: 'C', x: 5.0,  y: 0,   support: null,       fx: 0,  fy: 0 },
        { id: 'D', x: 7.5,  y: 0,   support: null,       fx: 0,  fy: 0 },
        { id: 'E', x: 10.0, y: 0,   support: 'roller_x', fx: 0,  fy: 0 },
        { id: 'F', x: 2.5,  y: 1.8, support: null,       fx: 12, fy: -32 },
        { id: 'G', x: 5.0,  y: 3.4, support: null,       fx: 0,  fy: -46 },
        { id: 'H', x: 7.5,  y: 1.8, support: null,       fx: 0,  fy: -32 },
        { id: 'L', x: -1.3, y: 0.9, support: null,       fx: 0,  fy: 0 },
        { id: 'R', x: 11.3, y: 0.9, support: null,       fx: 0,  fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 180, buckleK: 1600 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 180, buckleK: 1600 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 180, buckleK: 1600 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 180, buckleK: 1600 },
        { id: 'A-F', n1: 'A', n2: 'F', tMax: 200, buckleK: 2200 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 200, buckleK: 2200 },
        { id: 'G-H', n1: 'G', n2: 'H', tMax: 200, buckleK: 2200 },
        { id: 'H-E', n1: 'H', n2: 'E', tMax: 200, buckleK: 2200 },
        { id: 'B-F', n1: 'B', n2: 'F', tMax: 130, buckleK: 1100 },
        { id: 'D-H', n1: 'D', n2: 'H', tMax: 130, buckleK: 1100 },
        { id: 'F-C', n1: 'F', n2: 'C', tMax: 160, buckleK: 1800 },
        { id: 'H-C', n1: 'H', n2: 'C', tMax: 160, buckleK: 1800 },
        { id: 'C-G', n1: 'C', n2: 'G', tMax: 160, buckleK: 1800 },
        { id: 'F-H', n1: 'F', n2: 'H', tMax: 160, buckleK: 2600 },
        { id: 'A-L', n1: 'A', n2: 'L', tMax: 100, buckleK: 900 },
        { id: 'F-L', n1: 'F', n2: 'L', tMax: 100, buckleK: 900 },
        { id: 'E-R', n1: 'E', n2: 'R', tMax: 100, buckleK: 900 },
        { id: 'H-R', n1: 'H', n2: 'R', tMax: 100, buckleK: 900 }
      ]
    },

    {
      id: 'stage-easy-pedestrian',
      tier: 'easy',
      title: '公園人行天橋（普拉特）',
      subtitle: '新手必練：對稱普拉特桁架＋大量明顯零力桿！',
      difficulty: '★☆☆ 簡單',
      chapters: ['Ch.9 普拉特桁架', 'Ch.9 零力桿練習'],
      theme: 'bridge',
      briefing: '天橋正中央 C 點聚集了 40 kN 行人載重！兩側燈柱與無載垂直桿都藏著 0 kN 零力桿，非常適合練習節點法心算！',
      lessonTitle: '普拉特桁架（Pratt Truss）的斜桿受拉特性',
      lessonText: '當重物壓在跨中 C 點時，向中央傾斜的腹桿 F-C、H-C 呈現受拉狀態，而未受外力的節點 B、D、G 都產生了經典的 T 字零力桿！',
      nodes: [
        { id: 'A', x: 0,   y: 0, support: 'pin',      fx: 0, fy: 0 },
        { id: 'B', x: 2.5, y: 0, support: null,       fx: 0, fy: 0 },
        { id: 'C', x: 5.0, y: 0, support: null,       fx: 0, fy: -40 },
        { id: 'D', x: 7.5, y: 0, support: null,       fx: 0, fy: 0 },
        { id: 'E', x: 10,  y: 0, support: 'roller_x', fx: 0, fy: 0 },
        { id: 'L', x: 0,   y: 2, support: null,       fx: 0, fy: 0 },
        { id: 'F', x: 2.5, y: 2, support: null,       fx: 0, fy: 0 },
        { id: 'G', x: 5.0, y: 2, support: null,       fx: 0, fy: 0 },
        { id: 'H', x: 7.5, y: 2, support: null,       fx: 0, fy: 0 },
        { id: 'R', x: 10,  y: 2, support: null,       fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 165, buckleK: 1500 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 165, buckleK: 1500 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 165, buckleK: 1500 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 165, buckleK: 1500 },
        { id: 'L-F', n1: 'L', n2: 'F', tMax: 130, buckleK: 1100 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 180, buckleK: 2100 },
        { id: 'G-H', n1: 'G', n2: 'H', tMax: 180, buckleK: 2100 },
        { id: 'H-R', n1: 'H', n2: 'R', tMax: 130, buckleK: 1100 },
        { id: 'A-L', n1: 'A', n2: 'L', tMax: 130, buckleK: 1100 },
        { id: 'B-F', n1: 'B', n2: 'F', tMax: 140, buckleK: 1200 },
        { id: 'C-G', n1: 'C', n2: 'G', tMax: 140, buckleK: 1200 },
        { id: 'D-H', n1: 'D', n2: 'H', tMax: 140, buckleK: 1200 },
        { id: 'E-R', n1: 'E', n2: 'R', tMax: 130, buckleK: 1100 },
        { id: 'A-F', n1: 'A', n2: 'F', tMax: 165, buckleK: 1700 },
        { id: 'F-C', n1: 'F', n2: 'C', tMax: 165, buckleK: 1700 },
        { id: 'H-C', n1: 'H', n2: 'C', tMax: 165, buckleK: 1700 },
        { id: 'H-E', n1: 'H', n2: 'E', tMax: 165, buckleK: 1700 }
      ]
    },

    {
      id: 'stage-easy-billboard',
      tier: 'easy',
      title: '高速公路鋼架看板塔',
      subtitle: '超靜定入門：雙層 X 斜撐＋三組無載照明架！',
      difficulty: '★☆☆ 簡單',
      chapters: ['Ch.9 X型斜撐', 'Ch.9 零力桿法則'],
      theme: 'tower',
      briefing: '雙腳穩固固定的看板鋼塔！左右投射燈架與頂端避雷針共藏著 6 根明顯零力桿，塔身的 X 交叉斜撐也能輕鬆二抽一！',
      lessonTitle: '雙層 X 交叉斜撐的冗餘安全感',
      lessonText: '雙腳皆用 Pin 固定加上兩層 X 交叉斜撐，讓結構有多重傳力路徑；就算各抽掉一根斜撐，另一根也能穩穩接手側風剪力！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'B', x: 4,    y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'C', x: 0,    y: 2,   support: null,  fx: 10, fy: 0 },
        { id: 'D', x: 4,    y: 2,   support: null,  fx: 0,  fy: 0 },
        { id: 'E', x: 0,    y: 4,   support: null,  fx: 16, fy: -24 },
        { id: 'F', x: 4,    y: 4,   support: null,  fx: 0,  fy: -24 },
        { id: 'L', x: -1.4, y: 3.0, support: null,  fx: 0,  fy: 0 },
        { id: 'R', x: 5.4,  y: 3.0, support: null,  fx: 0,  fy: 0 },
        { id: 'T', x: 2.0,  y: 5.2, support: null,  fx: 0,  fy: 0 }
      ],
      members: [
        { id: 'A-C', n1: 'A', n2: 'C', tMax: 165, buckleK: 1600 },
        { id: 'B-D', n1: 'B', n2: 'D', tMax: 165, buckleK: 1600 },
        { id: 'C-E', n1: 'C', n2: 'E', tMax: 165, buckleK: 1600 },
        { id: 'D-F', n1: 'D', n2: 'F', tMax: 165, buckleK: 1600 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 155, buckleK: 1800 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 155, buckleK: 1800 },
        { id: 'A-D', n1: 'A', n2: 'D', tMax: 155, buckleK: 2200 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 155, buckleK: 2200 },
        { id: 'C-F', n1: 'C', n2: 'F', tMax: 155, buckleK: 2200 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 155, buckleK: 2200 },
        { id: 'C-L', n1: 'C', n2: 'L', tMax: 110, buckleK: 900 },
        { id: 'E-L', n1: 'E', n2: 'L', tMax: 110, buckleK: 900 },
        { id: 'D-R', n1: 'D', n2: 'R', tMax: 110, buckleK: 900 },
        { id: 'F-R', n1: 'F', n2: 'R', tMax: 110, buckleK: 900 },
        { id: 'E-T', n1: 'E', n2: 'T', tMax: 110, buckleK: 900 },
        { id: 'F-T', n1: 'F', n2: 'T', tMax: 110, buckleK: 900 }
      ]
    },

    {
      id: 'stage-easy-shed',
      tier: 'easy',
      title: '倉庫單坡雨遮桁架',
      subtitle: '不對稱斜頂＋前後裝飾雨簷零力桿！',
      difficulty: '★☆☆ 簡單',
      chapters: ['Ch.4 靜力平衡', 'Ch.9 零力桿法則'],
      theme: 'roof',
      briefing: '單向傾斜的物流倉庫屋頂承受雨雪！前後突出的遮雨簷藏有 4 根零力桿，中間兩格也配置了可二選一的 X 交叉斜撐！',
      lessonTitle: '不對稱桁架也能套用零力桿法則',
      lessonText: '就算整座桁架左右不對稱，零力桿法則只看「單一節點」的局部平衡：只要節點無外力無支撐、只連兩根不共線桿，照樣是 0 kN！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'pin',      fx: 0, fy: 0 },
        { id: 'B', x: 3,    y: 0,   support: null,       fx: 0, fy: 0 },
        { id: 'C', x: 6,    y: 0,   support: null,       fx: 0, fy: 0 },
        { id: 'D', x: 9,    y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'E', x: 0,    y: 3.0, support: null,       fx: 0, fy: -24 },
        { id: 'F', x: 3,    y: 2.3, support: null,       fx: 0, fy: -32 },
        { id: 'G', x: 6,    y: 1.6, support: null,       fx: 0, fy: -24 },
        { id: 'L', x: -1.3, y: 1.5, support: null,       fx: 0, fy: 0 },
        { id: 'R', x: 10.3, y: 0.9, support: null,       fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 165, buckleK: 1600 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 165, buckleK: 1600 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 165, buckleK: 1600 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 175, buckleK: 1800 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 175, buckleK: 1800 },
        { id: 'G-D', n1: 'G', n2: 'D', tMax: 175, buckleK: 1800 },
        { id: 'A-E', n1: 'A', n2: 'E', tMax: 165, buckleK: 1700 },
        { id: 'B-F', n1: 'B', n2: 'F', tMax: 165, buckleK: 1600 },
        { id: 'C-G', n1: 'C', n2: 'G', tMax: 165, buckleK: 1600 },
        { id: 'A-F', n1: 'A', n2: 'F', tMax: 160, buckleK: 2000 },
        { id: 'B-E', n1: 'B', n2: 'E', tMax: 160, buckleK: 2000 },
        { id: 'B-G', n1: 'B', n2: 'G', tMax: 160, buckleK: 2000 },
        { id: 'C-F', n1: 'C', n2: 'F', tMax: 160, buckleK: 2000 },
        { id: 'A-L', n1: 'A', n2: 'L', tMax: 110, buckleK: 900 },
        { id: 'E-L', n1: 'E', n2: 'L', tMax: 110, buckleK: 900 },
        { id: 'D-R', n1: 'D', n2: 'R', tMax: 110, buckleK: 900 },
        { id: 'G-R', n1: 'G', n2: 'R', tMax: 110, buckleK: 900 }
      ]
    },

    // =========================================================================
    // 🟡 MEDIUM TIER (5 Stages)
    // =========================================================================
    {
      id: 'stage-2-tower',
      tier: 'medium',
      title: '強風 X 型鋼骨電塔',
      subtitle: '超靜定心理戰：抽掉一根 X 斜撐，另一根瞬間緊繃！',
      difficulty: '★★☆ 中等',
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

    {
      id: 'stage-5-double-span',
      tier: 'medium',
      title: '雙跨連續鋼骨大橋',
      subtitle: '三支承外超靜定！中央橋墩附近藏有大量可拆桿件！',
      difficulty: '★★☆ 中等',
      chapters: ['Ch.8 外超靜定支承', 'Ch.9 連續桁架', 'Ch.11 負彎矩區'],
      theme: 'bridge',
      briefing: '擁有左、中、右三座橋墩的雙跨連續大橋！兩側橋塔裝飾架、無載 T 字節點與中墩 X 斜撐讓可拆桿數破紀錄！',
      lessonTitle: '三支承連續橋（Continuous Truss）的反力分攤',
      lessonText: '當橋梁中間多了一座滾軸橋墩（D 點），總反力數達到 4 個（外超靜定），跨中下沉與內力大幅降低！但注意中央橋墩上方變成「負彎矩區」，上弦桿會反轉成受拉！',
      nodes: [
        { id: 'A', x: 0,  y: 0,   support: 'pin',      fx: 0, fy: 0 },
        { id: 'B', x: 2,  y: 0,   support: null,       fx: 0, fy: 0 },
        { id: 'C', x: 4,  y: 0,   support: null,       fx: 0, fy: -55 },
        { id: 'D', x: 6,  y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'E', x: 8,  y: 0,   support: null,       fx: 0, fy: -55 },
        { id: 'F', x: 10, y: 0,   support: null,       fx: 0, fy: 0 },
        { id: 'G', x: 12, y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'P', x: 0,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'H', x: 2,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'I', x: 4,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'J', x: 6,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'K', x: 8,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'L', x: 10, y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'Q', x: 12, y: 2.2, support: null,       fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 160, buckleK: 1500 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 160, buckleK: 1500 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 180, buckleK: 1600 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 180, buckleK: 1600 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 160, buckleK: 1500 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 160, buckleK: 1500 },
        { id: 'P-H', n1: 'P', n2: 'H', tMax: 130, buckleK: 1100 },
        { id: 'H-I', n1: 'H', n2: 'I', tMax: 170, buckleK: 1500 },
        { id: 'I-J', n1: 'I', n2: 'J', tMax: 170, buckleK: 1500 },
        { id: 'J-K', n1: 'J', n2: 'K', tMax: 170, buckleK: 1500 },
        { id: 'K-L', n1: 'K', n2: 'L', tMax: 170, buckleK: 1500 },
        { id: 'L-Q', n1: 'L', n2: 'Q', tMax: 130, buckleK: 1100 },
        { id: 'A-P', n1: 'A', n2: 'P', tMax: 130, buckleK: 1100 },
        { id: 'B-H', n1: 'B', n2: 'H', tMax: 130, buckleK: 1100 },
        { id: 'C-I', n1: 'C', n2: 'I', tMax: 150, buckleK: 1400 },
        { id: 'D-J', n1: 'D', n2: 'J', tMax: 170, buckleK: 1600 },
        { id: 'E-K', n1: 'E', n2: 'K', tMax: 150, buckleK: 1400 },
        { id: 'F-L', n1: 'F', n2: 'L', tMax: 130, buckleK: 1100 },
        { id: 'G-Q', n1: 'G', n2: 'Q', tMax: 130, buckleK: 1100 },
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

    {
      id: 'stage-med-arch',
      tier: 'medium',
      title: '弓弦鋼拱橋（Bowstring）',
      subtitle: '上拱受壓、下弦受拉！找出橋側燈柱與中跨吊桿玄機！',
      difficulty: '★★☆ 中等',
      chapters: ['Ch.9 拱形桁架', 'Ch.11 拉壓互補'],
      theme: 'bridge',
      briefing: '優雅的弧形鋼拱將重卡重量轉成拱肋壓力，再由水平底弦拉住不外擴！找找看哪些垂直吊桿與側邊燈柱其實是 0 kN 零力桿！',
      lessonTitle: '弓弦拱橋（Bowstring Arch）的內力美學',
      lessonText: '拱形上弦順著彎矩曲線隆起，讓跨中上弦的壓力比平橋更小；底部水平弦桿像弓弦一樣拉住拱腳，減少橋墩承受的水平推力！',
      nodes: [
        { id: 'A', x: 0,  y: 0,   support: 'pin',      fx: 0, fy: 0 },
        { id: 'B', x: 2,  y: 0,   support: null,       fx: 0, fy: 0 },
        { id: 'C', x: 4,  y: 0,   support: null,       fx: 0, fy: -45 },
        { id: 'D', x: 6,  y: 0,   support: null,       fx: 0, fy: -45 },
        { id: 'E', x: 8,  y: 0,   support: null,       fx: 0, fy: 0 },
        { id: 'F', x: 10, y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'G', x: 2,  y: 1.9, support: null,       fx: 0, fy: 0 },
        { id: 'H', x: 4,  y: 2.9, support: null,       fx: 0, fy: 0 },
        { id: 'I', x: 6,  y: 2.9, support: null,       fx: 0, fy: 0 },
        { id: 'J', x: 8,  y: 1.9, support: null,       fx: 0, fy: 0 },
        { id: 'L', x: 0,  y: 1.6, support: null,       fx: 0, fy: 0 },
        { id: 'R', x: 10, y: 1.6, support: null,       fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', tMax: 170, buckleK: 1500 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 170, buckleK: 1500 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 180, buckleK: 1600 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 170, buckleK: 1500 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 170, buckleK: 1500 },
        { id: 'A-G', n1: 'A', n2: 'G', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'G-H', n1: 'G', n2: 'H', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'H-I', n1: 'H', n2: 'I', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'I-J', n1: 'I', n2: 'J', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'J-F', n1: 'J', n2: 'F', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'B-G', n1: 'B', n2: 'G', tMax: 140, buckleK: 1200 },
        { id: 'C-H', n1: 'C', n2: 'H', tMax: 150, buckleK: 1400 },
        { id: 'D-I', n1: 'D', n2: 'I', tMax: 150, buckleK: 1400 },
        { id: 'E-J', n1: 'E', n2: 'J', tMax: 140, buckleK: 1200 },
        { id: 'G-C', n1: 'G', n2: 'C', tMax: 160, buckleK: 1600 },
        { id: 'C-I', n1: 'C', n2: 'I', tMax: 150, buckleK: 1600 },
        { id: 'D-H', n1: 'D', n2: 'H', tMax: 150, buckleK: 1600 },
        { id: 'J-D', n1: 'J', n2: 'D', tMax: 160, buckleK: 1600 },
        { id: 'A-L', n1: 'A', n2: 'L', tMax: 110, buckleK: 900 },
        { id: 'L-G', n1: 'L', n2: 'G', tMax: 110, buckleK: 900 },
        { id: 'F-R', n1: 'F', n2: 'R', tMax: 110, buckleK: 900 },
        { id: 'R-J', n1: 'R', n2: 'J', tMax: 110, buckleK: 900 }
      ]
    },

    {
      id: 'stage-med-gantry',
      tier: 'medium',
      title: '貨櫃場龍門起重機',
      subtitle: '高架雙門架＋偏心重載＋左右檢修懸挑平台！',
      difficulty: '★★☆ 中等',
      chapters: ['Ch.5 偏心反力', 'Ch.9 門架桁架'],
      theme: 'tower',
      briefing: '高架龍門起重機正吊起偏心貨櫃（48 kN 與 28 kN）！左右端突出來的檢修平台藏有零力桿，高架橫樑內也有 X 交叉斜撐可拆除！',
      lessonTitle: '門架起重機（Gantry Crane）的偏心載重傳遞',
      lessonText: '當重物偏左吊掛時，左側門腳承受較大的垂直反力；門腳採用三角形 A 字架才能抵抗橫向水平剪力不致傾倒！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'pin',      fx: 0, fy: 0 },
        { id: 'B', x: 1.8,  y: 0,   support: 'pin',      fx: 0, fy: 0 },
        { id: 'C', x: 8.2,  y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'D', x: 10.0, y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'E', x: 0.9,  y: 3.4, support: null,       fx: 0, fy: 0 },
        { id: 'F', x: 3.6,  y: 3.4, support: null,       fx: 0, fy: -48 },
        { id: 'G', x: 6.4,  y: 3.4, support: null,       fx: 0, fy: -28 },
        { id: 'H', x: 9.1,  y: 3.4, support: null,       fx: 0, fy: 0 },
        { id: 'I', x: 0.9,  y: 5.2, support: null,       fx: 0, fy: 0 },
        { id: 'J', x: 3.6,  y: 5.2, support: null,       fx: 0, fy: 0 },
        { id: 'K', x: 6.4,  y: 5.2, support: null,       fx: 0, fy: 0 },
        { id: 'L', x: 9.1,  y: 5.2, support: null,       fx: 0, fy: 0 },
        { id: 'P', x: -0.7, y: 4.3, support: null,       fx: 0, fy: 0 },
        { id: 'Q', x: 10.7, y: 4.3, support: null,       fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-E', n1: 'A', n2: 'E', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'B-E', n1: 'B', n2: 'E', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'C-H', n1: 'C', n2: 'H', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'D-H', n1: 'D', n2: 'H', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'C-D', n1: 'C', n2: 'D', material: 'ibeam', tMax: 220, buckleK: 2600 },
        { id: 'B-F', n1: 'B', n2: 'F', material: 'steel', tMax: 165, buckleK: 1900 },
        { id: 'C-G', n1: 'C', n2: 'G', material: 'steel', tMax: 165, buckleK: 1900 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 180, buckleK: 1700 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 180, buckleK: 1700 },
        { id: 'G-H', n1: 'G', n2: 'H', tMax: 180, buckleK: 1700 },
        { id: 'I-J', n1: 'I', n2: 'J', tMax: 180, buckleK: 1700 },
        { id: 'J-K', n1: 'J', n2: 'K', tMax: 180, buckleK: 1700 },
        { id: 'K-L', n1: 'K', n2: 'L', tMax: 180, buckleK: 1700 },
        { id: 'E-I', n1: 'E', n2: 'I', tMax: 165, buckleK: 1600 },
        { id: 'F-J', n1: 'F', n2: 'J', tMax: 165, buckleK: 1600 },
        { id: 'G-K', n1: 'G', n2: 'K', tMax: 165, buckleK: 1600 },
        { id: 'H-L', n1: 'H', n2: 'L', tMax: 165, buckleK: 1600 },
        { id: 'E-J', n1: 'E', n2: 'J', tMax: 165, buckleK: 1900 },
        { id: 'F-I', n1: 'F', n2: 'I', tMax: 165, buckleK: 1900 },
        { id: 'F-K', n1: 'F', n2: 'K', tMax: 165, buckleK: 1900 },
        { id: 'G-J', n1: 'G', n2: 'J', tMax: 165, buckleK: 1900 },
        { id: 'G-L', n1: 'G', n2: 'L', tMax: 165, buckleK: 1900 },
        { id: 'H-K', n1: 'H', n2: 'K', tMax: 165, buckleK: 1900 },
        { id: 'E-P', n1: 'E', n2: 'P', tMax: 110, buckleK: 900 },
        { id: 'I-P', n1: 'I', n2: 'P', tMax: 110, buckleK: 900 },
        { id: 'H-Q', n1: 'H', n2: 'Q', tMax: 110, buckleK: 900 },
        { id: 'L-Q', n1: 'L', n2: 'Q', tMax: 110, buckleK: 900 }
      ]
    },

    {
      id: 'stage-med-canopy',
      tier: 'medium',
      title: '高鐵站雙翼懸臂雨棚',
      subtitle: '中央雙柱撐起兩翼！翼端拉索受拉、下弦受壓！',
      difficulty: '★★☆ 中等',
      chapters: ['Ch.5 懸臂力矩', 'Ch.11 纜索受拉'],
      theme: 'roof',
      briefing: '像高鐵站月台一樣，由中央雙柱往左右伸出兩座大懸臂雨棚！上方斜拉鋼索扛住雙翼拉力，兩翼最外側與屋脊藏著 6 根零力桿！',
      lessonTitle: '對稱雙翼懸臂的力矩自平衡',
      lessonText: '左右兩翼對稱伸展，讓兩側產生的傾覆力矩在中央互相抵銷！但只要左側吹來陣風，中央 X 斜撐就必須挺身扛住水平剪力！',
      nodes: [
        { id: 'A', x: 3.5,  y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'B', x: 6.5,  y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'C', x: 0.5,  y: 2.6, support: null,  fx: 0,  fy: -28 },
        { id: 'D', x: 3.5,  y: 2.6, support: null,  fx: 0,  fy: 0 },
        { id: 'E', x: 6.5,  y: 2.6, support: null,  fx: 0,  fy: 0 },
        { id: 'F', x: 9.5,  y: 2.6, support: null,  fx: 0,  fy: -28 },
        { id: 'G', x: 3.5,  y: 4.4, support: null,  fx: 14, fy: 0 },
        { id: 'H', x: 6.5,  y: 4.4, support: null,  fx: 0,  fy: 0 },
        { id: 'L', x: -0.9, y: 3.4, support: null,  fx: 0,  fy: 0 },
        { id: 'R', x: 10.9, y: 3.4, support: null,  fx: 0,  fy: 0 },
        { id: 'T', x: 5.0,  y: 5.5, support: null,  fx: 0,  fy: 0 }
      ],
      members: [
        { id: 'A-D', n1: 'A', n2: 'D', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'B-E', n1: 'B', n2: 'E', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'D-G', n1: 'D', n2: 'G', tMax: 170, buckleK: 1600 },
        { id: 'E-H', n1: 'E', n2: 'H', tMax: 170, buckleK: 1600 },
        { id: 'C-D', n1: 'C', n2: 'D', material: 'ibeam', tMax: 220, buckleK: 2400 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 170, buckleK: 1800 },
        { id: 'E-F', n1: 'E', n2: 'F', material: 'ibeam', tMax: 220, buckleK: 2400 },
        { id: 'G-H', n1: 'G', n2: 'H', tMax: 170, buckleK: 1800 },
        { id: 'C-G', n1: 'C', n2: 'G', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'F-H', n1: 'F', n2: 'H', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'A-E', n1: 'A', n2: 'E', tMax: 160, buckleK: 2000 },
        { id: 'B-D', n1: 'B', n2: 'D', tMax: 160, buckleK: 2000 },
        { id: 'D-H', n1: 'D', n2: 'H', tMax: 160, buckleK: 2000 },
        { id: 'E-G', n1: 'E', n2: 'G', tMax: 160, buckleK: 2000 },
        { id: 'C-L', n1: 'C', n2: 'L', tMax: 110, buckleK: 900 },
        { id: 'G-L', n1: 'G', n2: 'L', tMax: 110, buckleK: 900 },
        { id: 'F-R', n1: 'F', n2: 'R', tMax: 110, buckleK: 900 },
        { id: 'H-R', n1: 'H', n2: 'R', tMax: 110, buckleK: 900 },
        { id: 'G-T', n1: 'G', n2: 'T', tMax: 110, buckleK: 900 },
        { id: 'H-T', n1: 'H', n2: 'T', tMax: 110, buckleK: 900 }
      ]
    },

    // =========================================================================
    // 🔴 HARD TIER (6 Stages — multi-material, buckling traps, cables, high tension!)
    // =========================================================================
    {
      id: 'stage-3-crane',
      tier: 'hard',
      title: '港口極限懸臂吊車',
      subtitle: '分清「真零力桿」與「防挫屈保命桿」！',
      difficulty: '★★★ 困難',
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

    {
      id: 'stage-6-observatory',
      tier: 'hard',
      title: '懸臂觀景雷達塔',
      subtitle: '側風＋偏心懸臂觀景台＋多層 X 斜撐！',
      difficulty: '★★★ 困難',
      chapters: ['Ch.5 偏心力矩', 'Ch.9 複合桁架', 'Ch.13 雙腳錨固'],
      theme: 'tower',
      briefing: '塔頂向右伸出懸臂觀景台又遭側風吹襲！雙腳 Pin 固定，周圍掛了三組無載雷達架（共 6 根零力桿），塔身則是滿滿的 X 斜撐心理博弈！',
      lessonTitle: '偏心懸臂＋側風的雙重傾覆力矩',
      lessonText: '向右的側風與右側觀景台同時產生順時針傾覆力矩，讓左塔柱被猛力向上拉扯、右塔柱被狠狠壓縮！此時左側地基必須用 Pin 錨固抗拔！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'B', x: 3.5,  y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'C', x: 0,    y: 2,   support: null,  fx: 0,  fy: 0 },
        { id: 'D', x: 3.5,  y: 2,   support: null,  fx: 0,  fy: 0 },
        { id: 'E', x: 0,    y: 4,   support: null,  fx: 18, fy: 0 },
        { id: 'F', x: 3.5,  y: 4,   support: null,  fx: 0,  fy: 0 },
        { id: 'G', x: 0,    y: 6,   support: null,  fx: 22, fy: 0 },
        { id: 'H', x: 3.5,  y: 6,   support: null,  fx: 0,  fy: -30 },
        { id: 'M', x: 6.0,  y: 4,   support: null,  fx: 0,  fy: 0 },
        { id: 'N', x: 6.0,  y: 6,   support: null,  fx: 0,  fy: -38 },
        { id: 'T', x: 1.75, y: 7.5, support: null,  fx: 0,  fy: 0 },
        { id: 'S', x: -1.4, y: 3.0, support: null,  fx: 0,  fy: 0 },
        { id: 'K', x: 7.4,  y: 5.0, support: null,  fx: 0,  fy: 0 }
      ],
      members: [
        { id: 'A-C', n1: 'A', n2: 'C', tMax: 210, buckleK: 2000 },
        { id: 'B-D', n1: 'B', n2: 'D', tMax: 220, buckleK: 2100 },
        { id: 'C-E', n1: 'C', n2: 'E', tMax: 190, buckleK: 1800 },
        { id: 'D-F', n1: 'D', n2: 'F', tMax: 210, buckleK: 1900 },
        { id: 'E-G', n1: 'E', n2: 'G', tMax: 170, buckleK: 1600 },
        { id: 'F-H', n1: 'F', n2: 'H', tMax: 190, buckleK: 1800 },
        { id: 'C-D', n1: 'C', n2: 'D', tMax: 160, buckleK: 2000 },
        { id: 'E-F', n1: 'E', n2: 'F', tMax: 170, buckleK: 2000 },
        { id: 'G-H', n1: 'G', n2: 'H', tMax: 170, buckleK: 2000 },
        { id: 'A-D', n1: 'A', n2: 'D', tMax: 160, buckleK: 2200 },
        { id: 'B-C', n1: 'B', n2: 'C', tMax: 160, buckleK: 2200 },
        { id: 'C-F', n1: 'C', n2: 'F', tMax: 160, buckleK: 2200 },
        { id: 'D-E', n1: 'D', n2: 'E', tMax: 160, buckleK: 2200 },
        { id: 'E-H', n1: 'E', n2: 'H', tMax: 160, buckleK: 2200 },
        { id: 'F-G', n1: 'F', n2: 'G', tMax: 160, buckleK: 2200 },
        { id: 'F-M', n1: 'F', n2: 'M', tMax: 180, buckleK: 1800 },
        { id: 'H-N', n1: 'H', n2: 'N', tMax: 180, buckleK: 1800 },
        { id: 'M-N', n1: 'M', n2: 'N', tMax: 150, buckleK: 1500 },
        { id: 'F-N', n1: 'F', n2: 'N', tMax: 160, buckleK: 1800 },
        { id: 'M-H', n1: 'M', n2: 'H', tMax: 160, buckleK: 1800 },
        { id: 'G-T', n1: 'G', n2: 'T', tMax: 100, buckleK: 900 },
        { id: 'H-T', n1: 'H', n2: 'T', tMax: 100, buckleK: 900 },
        { id: 'C-S', n1: 'C', n2: 'S', tMax: 100, buckleK: 900 },
        { id: 'E-S', n1: 'E', n2: 'S', tMax: 100, buckleK: 900 },
        { id: 'M-K', n1: 'M', n2: 'K', tMax: 100, buckleK: 900 },
        { id: 'N-K', n1: 'N', n2: 'K', tMax: 100, buckleK: 900 }
      ]
    },

    {
      id: 'stage-7-cable-bridge',
      tier: 'hard',
      title: '斜張鋼索跨海大橋',
      subtitle: '多材質實戰：高張力鋼索只受拉、竹籤桿一壓就彎！',
      difficulty: '★★★ 困難',
      chapters: ['Ch.11 纜繩只受拉', 'Ch.13 工字鋼慣性矩', 'Ch.9 複合斜張橋'],
      theme: 'bridge',
      briefing: '主橋塔由粗壯工字鋼構成，兩側斜張「鋼索」只能受拉不能受壓！橋體還混入細長竹籤桿與塔頂無載零力架，抽錯可能讓鋼索鬆弛失效！',
      lessonTitle: '鋼索（Cable）只受拉特性與工字鋼分工',
      lessonText: '鋼索極輕且抗拉超強，但只要內力轉為壓力就會立刻鬆弛下垂（軸力變 0 kN）！因此斜張橋會用「工字鋼」扛壓、用「鋼索」扛拉！',
      nodes: [
        { id: 'A', x: 0,  y: 0,   support: 'pin',      fx: 0, fy: 0 },
        { id: 'B', x: 2.5,y: 0,   support: null,       fx: 0, fy: -40 },
        { id: 'C', x: 5.0,y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'D', x: 7.5,y: 0,   support: null,       fx: 0, fy: -40 },
        { id: 'E', x: 10, y: 0,   support: 'roller_x', fx: 0, fy: 0 },
        { id: 'F', x: 2.5,y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'G', x: 5.0,y: 3.4, support: null,       fx: 0, fy: 0 },
        { id: 'H', x: 7.5,y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'L', x: 0,  y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'R', x: 10, y: 2.2, support: null,       fx: 0, fy: 0 },
        { id: 'S', x: 5.0,y: 4.8, support: null,       fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'B-C', n1: 'B', n2: 'C', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'C-D', n1: 'C', n2: 'D', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'D-E', n1: 'D', n2: 'E', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'C-G', n1: 'C', n2: 'G', material: 'ibeam', tMax: 270, buckleK: 3600 },
        { id: 'G-B', n1: 'G', n2: 'B', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'G-D', n1: 'G', n2: 'D', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'G-F', n1: 'G', n2: 'F', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'G-H', n1: 'G', n2: 'H', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'A-F', n1: 'A', n2: 'F', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'E-H', n1: 'E', n2: 'H', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'B-F', n1: 'B', n2: 'F', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'D-H', n1: 'D', n2: 'H', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'F-C', n1: 'F', n2: 'C', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'H-C', n1: 'H', n2: 'C', material: 'steel', tMax: 165, buckleK: 1500 },
        { id: 'A-L', n1: 'A', n2: 'L', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'L-F', n1: 'L', n2: 'F', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'E-R', n1: 'E', n2: 'R', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'R-H', n1: 'R', n2: 'H', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'F-S', n1: 'F', n2: 'S', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'H-S', n1: 'H', n2: 'S', material: 'cable', tMax: 210, buckleK: 0 }
      ]
    },

    {
      id: 'stage-8-hybrid-tower',
      tier: 'hard',
      title: '複合材質摩天巨塔',
      subtitle: '工字鋼主柱 × 交叉鋼索 × 竹籤撐桿 × 零力天線！',
      difficulty: '★★★ 困難',
      chapters: ['Ch.9 零力桿', 'Ch.11 X鋼索鬆弛', 'Ch.13 歐拉挫屈'],
      theme: 'tower',
      briefing: '四種材質齊聚一堂！塔身 X 交叉處使用「高張力鋼索」——強風吹來時只有受拉那條在出力，另一條受壓鋼索已經鬆弛變成 0 kN！',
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
        { id: 'L', x: -1.2, y: 3.0, support: null,  fx: 0,  fy: 0 },
        { id: 'R', x: 5.2,  y: 3.0, support: null,  fx: 0,  fy: 0 },
        { id: 'T', x: 2.0,  y: 7.5, support: null,  fx: 0,  fy: 0 }
      ],
      members: [
        { id: 'A-C', n1: 'A', n2: 'C', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'B-D', n1: 'B', n2: 'D', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'C-E', n1: 'C', n2: 'E', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'D-F', n1: 'D', n2: 'F', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'E-G', n1: 'E', n2: 'G', material: 'steel', tMax: 180, buckleK: 1700 },
        { id: 'F-H', n1: 'F', n2: 'H', material: 'steel', tMax: 180, buckleK: 1700 },
        { id: 'C-D', n1: 'C', n2: 'D', material: 'steel', tMax: 165, buckleK: 1600 },
        { id: 'E-F', n1: 'E', n2: 'F', material: 'steel', tMax: 165, buckleK: 1600 },
        { id: 'G-H', n1: 'G', n2: 'H', material: 'bamboo', tMax: 120, buckleK: 520 },
        { id: 'A-D', n1: 'A', n2: 'D', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'B-C', n1: 'B', n2: 'C', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'C-F', n1: 'C', n2: 'F', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'D-E', n1: 'D', n2: 'E', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'E-H', n1: 'E', n2: 'H', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'F-G', n1: 'F', n2: 'G', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'C-L', n1: 'C', n2: 'L', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'E-L', n1: 'E', n2: 'L', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'D-R', n1: 'D', n2: 'R', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'F-R', n1: 'F', n2: 'R', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'G-T', n1: 'G', n2: 'T', material: 'steel',  tMax: 150, buckleK: 1200 },
        { id: 'H-T', n1: 'H', n2: 'T', material: 'steel',  tMax: 150, buckleK: 1200 }
      ]
    },

    {
      id: 'stage-hard-ski-jump',
      tier: 'hard',
      title: '阿爾卑斯懸崖跳台',
      subtitle: '斜向懸臂＋鋼索上弦＋竹籤撐桿的極限考驗！',
      difficulty: '★★★ 困難',
      chapters: ['Ch.5 斜向懸臂', 'Ch.11 鋼索受拉', 'Ch.13 竹籤挫屈'],
      theme: 'crane',
      briefing: '從懸崖斜向上延伸的高空跳台！工字鋼下脊受壓、鋼索上弦受拉，小心裡面混著脆弱的竹籤腹桿，一抽錯就會整根挫屈折斷！',
      lessonTitle: '斜向懸臂結構的拉壓分工',
      lessonText: '即使整座懸臂桁架傾斜向上，只要尖端有向下重力，上弦依舊全程受拉（適合鋼索）、下弦依舊全程受壓（必須用工字鋼抗挫屈）！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'roller_y', fx: 0, fy: 0 },
        { id: 'B', x: 0,    y: 2.6, support: 'pin',      fx: 0, fy: 0 },
        { id: 'C', x: 2.5,  y: 0.5, support: null,       fx: 0, fy: 0 },
        { id: 'D', x: 5.0,  y: 1.3, support: null,       fx: 0, fy: 0 },
        { id: 'E', x: 7.5,  y: 2.3, support: null,       fx: 0, fy: -36 },
        { id: 'F', x: 2.5,  y: 2.9, support: null,       fx: 0, fy: 0 },
        { id: 'G', x: 5.0,  y: 3.3, support: null,       fx: 0, fy: 0 },
        { id: 'T', x: -1.1, y: 1.3, support: null,       fx: 0, fy: 0 },
        { id: 'H', x: 2.5,  y: 4.3, support: null,       fx: 0, fy: 0 },
        { id: 'P', x: 8.8,  y: 3.1, support: null,       fx: 0, fy: 0 }
      ],
      members: [
        { id: 'A-B', n1: 'A', n2: 'B', material: 'steel', tMax: 165, buckleK: 1600 },
        { id: 'A-C', n1: 'A', n2: 'C', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'C-D', n1: 'C', n2: 'D', material: 'ibeam', tMax: 260, buckleK: 3200 },
        { id: 'D-E', n1: 'D', n2: 'E', material: 'ibeam', tMax: 240, buckleK: 2800 },
        { id: 'B-F', n1: 'B', n2: 'F', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'F-G', n1: 'F', n2: 'G', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'G-E', n1: 'G', n2: 'E', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'C-F', n1: 'C', n2: 'F', material: 'bamboo', tMax: 115, buckleK: 480 },
        { id: 'D-G', n1: 'D', n2: 'G', material: 'bamboo', tMax: 115, buckleK: 480 },
        { id: 'A-F', n1: 'A', n2: 'F', material: 'steel', tMax: 170, buckleK: 1900 },
        { id: 'B-C', n1: 'B', n2: 'C', material: 'steel', tMax: 170, buckleK: 1900 },
        { id: 'C-G', n1: 'C', n2: 'G', material: 'steel', tMax: 170, buckleK: 1900 },
        { id: 'F-D', n1: 'F', n2: 'D', material: 'steel', tMax: 170, buckleK: 1900 },
        { id: 'A-T', n1: 'A', n2: 'T', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'B-T', n1: 'B', n2: 'T', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'B-H', n1: 'B', n2: 'H', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'F-H', n1: 'F', n2: 'H', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'G-P', n1: 'G', n2: 'P', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'E-P', n1: 'E', n2: 'P', material: 'bamboo', tMax: 115, buckleK: 420 }
      ]
    },

    {
      id: 'stage-hard-launch-tower',
      tier: 'hard',
      title: '火箭發射懸臂發射架',
      subtitle: '終極大魔王：高塔鋼索＋雙節懸臂加油臂＋強風！',
      difficulty: '★★★ 困難',
      chapters: ['Ch.5 巨型偏心力矩', 'Ch.11 交叉鋼索', 'Ch.9 複合零力桿'],
      theme: 'tower',
      briefing: '太空發射塔向右伸出超長雙節加油臂，又遇高空強風！塔身 X 交叉鋼索暗藏鬆弛零力桿，周圍三組感測器架也是高手必搶的得分區！',
      lessonTitle: '大型複合桁架的全局受力觀',
      lessonText: '面對超過 25 根桿件的巨型桁架，高手會先用「局部節點法」秒掃外圍零力感測架，再判斷風向找出受壓鬆弛的鋼索！',
      nodes: [
        { id: 'A', x: 0,    y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'B', x: 3.2,  y: 0,   support: 'pin', fx: 0,  fy: 0 },
        { id: 'C', x: 0,    y: 2.0, support: null,  fx: 0,  fy: 0 },
        { id: 'D', x: 3.2,  y: 2.0, support: null,  fx: 0,  fy: 0 },
        { id: 'E', x: 0,    y: 4.0, support: null,  fx: 16, fy: 0 },
        { id: 'F', x: 3.2,  y: 4.0, support: null,  fx: 0,  fy: 0 },
        { id: 'G', x: 0,    y: 6.0, support: null,  fx: 20, fy: 0 },
        { id: 'H', x: 3.2,  y: 6.0, support: null,  fx: 0,  fy: 0 },
        { id: 'M', x: 5.7,  y: 4.0, support: null,  fx: 0,  fy: 0 },
        { id: 'N', x: 5.7,  y: 6.0, support: null,  fx: 0,  fy: 0 },
        { id: 'U', x: 8.2,  y: 4.0, support: null,  fx: 0,  fy: -32 },
        { id: 'V', x: 8.2,  y: 6.0, support: null,  fx: 0,  fy: 0 },
        { id: 'S', x: -1.3, y: 3.0, support: null,  fx: 0,  fy: 0 },
        { id: 'T', x: 1.6,  y: 7.4, support: null,  fx: 0,  fy: 0 },
        { id: 'K', x: 9.5,  y: 5.0, support: null,  fx: 0,  fy: 0 }
      ],
      members: [
        { id: 'A-C', n1: 'A', n2: 'C', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'B-D', n1: 'B', n2: 'D', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'C-E', n1: 'C', n2: 'E', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'D-F', n1: 'D', n2: 'F', material: 'ibeam', tMax: 270, buckleK: 3400 },
        { id: 'E-G', n1: 'E', n2: 'G', material: 'steel', tMax: 190, buckleK: 1900 },
        { id: 'F-H', n1: 'F', n2: 'H', material: 'steel', tMax: 190, buckleK: 1900 },
        { id: 'C-D', n1: 'C', n2: 'D', material: 'steel', tMax: 170, buckleK: 1800 },
        { id: 'E-F', n1: 'E', n2: 'F', material: 'steel', tMax: 170, buckleK: 1800 },
        { id: 'G-H', n1: 'G', n2: 'H', material: 'steel', tMax: 170, buckleK: 1800 },
        { id: 'A-D', n1: 'A', n2: 'D', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'B-C', n1: 'B', n2: 'C', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'C-F', n1: 'C', n2: 'F', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'D-E', n1: 'D', n2: 'E', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'E-H', n1: 'E', n2: 'H', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'F-G', n1: 'F', n2: 'G', material: 'cable', tMax: 210, buckleK: 0 },
        // Double-bay cantilever arm
        { id: 'F-M', n1: 'F', n2: 'M', material: 'ibeam', tMax: 250, buckleK: 3000 },
        { id: 'M-U', n1: 'M', n2: 'U', material: 'ibeam', tMax: 230, buckleK: 2600 },
        { id: 'H-N', n1: 'H', n2: 'N', material: 'cable', tMax: 210, buckleK: 0 },
        { id: 'N-V', n1: 'N', n2: 'V', material: 'steel', tMax: 170, buckleK: 1700 },
        { id: 'M-N', n1: 'M', n2: 'N', material: 'steel', tMax: 170, buckleK: 1700 },
        { id: 'U-V', n1: 'U', n2: 'V', material: 'bamboo', tMax: 120, buckleK: 520 },
        { id: 'F-N', n1: 'F', n2: 'N', material: 'steel', tMax: 180, buckleK: 2000 },
        { id: 'M-H', n1: 'M', n2: 'H', material: 'steel', tMax: 180, buckleK: 2000 },
        { id: 'M-V', n1: 'M', n2: 'V', material: 'steel', tMax: 170, buckleK: 1900 },
        { id: 'N-U', n1: 'N', n2: 'U', material: 'steel', tMax: 170, buckleK: 1900 },
        // 3 Unloaded zero-force sensor arrays (6 zero-force!)
        { id: 'C-S', n1: 'C', n2: 'S', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'E-S', n1: 'E', n2: 'S', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'G-T', n1: 'G', n2: 'T', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'H-T', n1: 'H', n2: 'T', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'U-K', n1: 'U', n2: 'K', material: 'bamboo', tMax: 115, buckleK: 420 },
        { id: 'V-K', n1: 'V', n2: 'K', material: 'bamboo', tMax: 115, buckleK: 420 }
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
        tier: 'custom',
        difficulty: '🛠️ 自定義',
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

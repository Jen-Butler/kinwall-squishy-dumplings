// The thirty kinds of dumpling, and how each is drawn with its color, eyes and hat (traits.js). Everything is painted on a canvas in a
// 512 x 512 square; squish.js bends that picture. All designs are this activity's own.
;(function (root) {
  const TAU = Math.PI * 2

  // feel: how it moves. foam = sinks in and rises back slowly, mochi = stretchy, jelly = wobbly.
  const BASKETS = [
    { id: 'classic', name: 'Dumpling House' },
    { id: 'forest', name: 'Forest Friends' },
    { id: 'sweet', name: 'Sweet Shop' },
    { id: 'magic', name: 'Magic Kitchen' },
    { id: 'jelly', name: 'Jelly Jar' },
  ]
  const D = (id, basket, name, shape, feel, base, shade, light, extra) => ({ id, basket, name, shape, feel, base, shade, light, ...extra })
  const LIST = [
    D('bao', 'classic', 'Bao Bun', 'bao', 'foam', '#FBEFDC', '#D9B58C', '#FFFDF7'),
    D('potsticker', 'classic', 'Potsticker', 'moon', 'mochi', '#F6DDAE', '#C98B45', '#FFF4D9', { deco: 'sear' }),
    D('shumai', 'classic', 'Shumai', 'shumai', 'foam', '#F9D66B', '#C98F2B', '#FFF0B5', { deco: 'peas' }),
    D('moneybag', 'classic', 'Money Bag', 'purse', 'mochi', '#F3C98B', '#B9773A', '#FFE9C4', { deco: 'chive' }),
    D('wonton', 'classic', 'Wonton', 'wonton', 'mochi', '#F8E8C8', '#CFA876', '#FFFAEE'),
    D('soup', 'classic', 'Soup Dumpling', 'drop', 'jelly', '#F9E6D2', '#D59A78', '#FFF8F0', { deco: 'soup' }),

    D('fox', 'forest', 'Fox', 'mochi', 'foam', '#F0893F', '#B4511D', '#FFC184', { deco: 'fox', pale: true }),
    D('fawn', 'forest', 'Fawn', 'mochi', 'foam', '#C98E5B', '#86532D', '#EBC198', { deco: 'fawn' }),
    D('bunny', 'forest', 'Bunny', 'mochi', 'foam', '#EFE6E4', '#B9A19F', '#FFFFFF', { deco: 'bunny' }),
    D('hedgehog', 'forest', 'Hedgehog', 'mochi', 'foam', '#E8C39A', '#A87446', '#FBE4C8', { deco: 'hedgehog' }),
    D('owl', 'forest', 'Owl', 'mochi', 'foam', '#8C7BA8', '#54456F', '#C0B1D8', { deco: 'owl', pale: true }),
    D('frog', 'forest', 'Tree Frog', 'mochi', 'jelly', '#7CC45A', '#3F8431', '#C2EE9E', { deco: 'frog' }),

    D('strawberry', 'sweet', 'Strawberry', 'mochi', 'mochi', '#F4697F', '#B72F4B', '#FFB4BF', { deco: 'strawberry' }),
    D('matcha', 'sweet', 'Matcha', 'bao', 'mochi', '#A9C77C', '#6A8B41', '#DBEBBE', { deco: 'dust' }),
    D('cocoa', 'sweet', 'Cocoa Drip', 'mochi', 'mochi', '#F6E3CF', '#C49C78', '#FFF8EF', { deco: 'drip' }),
    D('blueberry', 'sweet', 'Blueberry', 'bao', 'foam', '#7286D9', '#3D4B9C', '#B9C5FA', { deco: 'berry' }),
    D('peach', 'sweet', 'Peach', 'heart', 'mochi', '#FFB48F', '#DE6F5E', '#FFE0C8', { deco: 'peach' }),
    D('honey', 'sweet', 'Honey Bee', 'mochi', 'mochi', '#FFCB47', '#C98612', '#FFECA6', { deco: 'bee' }),

    D('unicorn', 'magic', 'Unicorn', 'mochi', 'mochi', '#FBF1FA', '#C9A9D6', '#FFFFFF', { deco: 'unicorn', hatAt: [150, 172, -0.42] }),
    D('galaxy', 'magic', 'Galaxy', 'bao', 'jelly', '#4B3A93', '#1E1752', '#8D78E0', { deco: 'galaxy', dark: true }),
    D('rainbow', 'magic', 'Rainbow', 'moon', 'mochi', '#FFF3E4', '#E0A9A0', '#FFFFFF', { deco: 'rainbow' }),
    D('moonlight', 'magic', 'Moonlight', 'drop', 'foam', '#B9CBEA', '#6E86B8', '#EDF4FF', { deco: 'moonlight' }),
    D('starry', 'magic', 'Lucky Star', 'star', 'mochi', '#FFD75E', '#DB9A1B', '#FFF3B8', { deco: 'none' }),
    D('dragon', 'magic', 'Little Dragon', 'mochi', 'foam', '#4DBFA5', '#1F7A6C', '#A6EBD8', { deco: 'dragon' }),

    D('grape', 'jelly', 'Grape Jelly', 'mochi', 'jelly', '#A060D8', '#5E2B96', '#D9B2F8', { clear: true, deco: 'bubbles' }),
    D('ocean', 'jelly', 'Tiny Ocean', 'mochi', 'jelly', '#43B4E4', '#1669A6', '#B4E9FB', { clear: true, deco: 'ocean' }),
    D('glitter', 'jelly', 'Glitter', 'heart', 'jelly', '#FF86BE', '#CC3F86', '#FFD0E6', { clear: true, deco: 'glitter' }),
    D('citrus', 'jelly', 'Orange Slice', 'mochi', 'jelly', '#FFA437', '#D9680F', '#FFDC9C', { clear: true, deco: 'citrus' }),
    D('sprinkle', 'jelly', 'Sprinkles', 'purse', 'jelly', '#FFC3DA', '#DD7BA6', '#FFEAF3', { clear: true, deco: 'sprinkles' }),
    D('kiwi', 'jelly', 'Kiwi Pop', 'star', 'jelly', '#A7D948', '#5D931C', '#E1F7A6', { clear: true, deco: 'kiwi', pale: true }),
  ]
  const byId = Object.fromEntries(LIST.map(d => [d.id, d]))

  // ---------- Drawing ----------
  /** The same "random" numbers every time, so a dumpling always looks the same. */
  function seeded(text) {
    let h = 2166136261
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296 }
  }
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})` }

  /** A closed smooth curve through the points. */
  function smooth(points) {
    const p = new Path2D(), n = points.length, at = i => points[(i + n) % n]
    p.moveTo(at(0)[0], at(0)[1])
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
      p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1])
    }
    p.closePath()
    return p
  }
  const polar = (n, r, cx, cy) => smooth(Array.from({ length: n }, (_, i) => { const t = i / n * TAU, [x, y] = r(t); return [cx + x, cy + y] }))

  // Each shape: its outline, where the face goes, and its folds (drawn over the body).
  const SHAPES = {
    mochi: { hat: [256, 150], face: 292, path: () => polar(40, t => { const c = Math.cos(t), s = Math.sin(t), e = 0.84; return [168 * Math.sign(c) * Math.abs(c) ** e, (s > 0 ? 122 : 148) * Math.sign(s) * Math.abs(s) ** e] }, 256, 280) },
    bao: {
      hat: [256, 136], face: 304,
      path: () => smooth([[256, 104], [286, 116], [300, 142], [352, 166], [408, 222], [430, 290], [414, 356], [364, 394], [256, 404], [148, 394], [98, 356], [82, 290], [104, 222], [160, 166], [212, 142], [226, 116]]),
      folds: (g, d) => swirl(g, d, 256, 140, 9, 118),
    },
    drop: {
      hat: [256, 136], face: 312,
      path: () => smooth([[256, 74], [280, 104], [292, 142], [334, 190], [394, 246], [424, 312], [404, 376], [346, 406], [256, 412], [166, 406], [108, 376], [88, 312], [118, 246], [178, 190], [220, 142], [232, 104]]),
      folds: (g, d) => swirl(g, d, 256, 118, 11, 150),
    },
    purse: {
      hat: [256, 118], face: 312,
      path: () => smooth([[186, 92], [214, 108], [236, 84], [258, 104], [282, 82], [302, 108], [330, 94], [322, 142], [298, 172], [358, 204], [416, 266], [424, 338], [376, 394], [256, 408], [136, 394], [88, 338], [96, 266], [154, 204], [214, 172], [192, 142]]),
      folds: (g, d) => {
        for (let i = -4; i <= 4; i++) fold(g, d, [256 + i * 9, 170], [256 + i * 16, 206], [256 + i * 26, 244 - Math.abs(i) * 4])
        for (let i = -3; i <= 3; i++) fold(g, d, [256 + i * 20, 108], [256 + i * 15, 134], [256 + i * 11, 162])
      },
    },
    shumai: {
      hat: [256, 158], face: 312,
      path: () => smooth([[112, 176], [140, 150], [164, 168], [192, 142], [222, 162], [256, 138], [290, 162], [320, 142], [348, 168], [372, 150], [400, 176], [394, 236], [408, 304], [394, 372], [344, 402], [256, 410], [168, 402], [118, 372], [104, 304], [118, 236]]),
      folds: (g, d) => { for (let i = -4; i <= 4; i++) if (i) fold(g, d, [256 + i * 32, 184], [256 + i * 32, 212], [256 + i * 35, 252 - Math.abs(i) * 3]) },
    },
    moon: {
      hat: [256, 160], face: 316,
      path: () => smooth([[72, 372], [66, 318], [88, 250], [116, 226], [122, 194], [158, 188], [172, 160], [208, 164], [232, 142], [256, 156], [280, 142], [304, 164], [340, 160], [354, 188], [390, 194], [396, 226], [424, 250], [446, 318], [440, 372], [392, 398], [256, 406], [120, 398]]),
      folds: (g, d) => { for (let i = -4; i <= 4; i++) { const a = -Math.PI / 2 + i * 0.29, x = 256 + Math.cos(a) * 176, y = 356 + Math.sin(a) * 196; fold(g, d, [x, y], [x + (256 - x) * 0.13 + 10, y + 30], [x + (256 - x) * 0.18, y + 58]) } },
    },
    wonton: {
      hat: [256, 142], face: 304,
      path: () => smooth([[256, 110], [300, 156], [350, 186], [420, 178], [462, 206], [444, 252], [418, 282], [420, 344], [370, 394], [256, 408], [142, 394], [92, 344], [94, 282], [68, 252], [50, 206], [92, 178], [162, 186], [212, 156]]),
      folds: (g, d) => {
        fold(g, d, [256, 128], [250, 176], [204, 226]); fold(g, d, [258, 134], [266, 180], [310, 226])
        fold(g, d, [440, 208], [404, 222], [380, 262]); fold(g, d, [72, 208], [108, 222], [132, 262])
        fold(g, d, [420, 192], [388, 206], [360, 236]); fold(g, d, [92, 192], [124, 206], [152, 236])
      },
    },
    star: { hat: [256, 132], face: 286, path: () => polar(40, t => { const r = 158 + 34 * Math.cos(5 * (t + Math.PI / 2)); return [r * Math.cos(t), r * Math.sin(t)] }, 256, 278) },
    heart: { hat: [256, 172], face: 276, path: () => smooth([[256, 168], [286, 134], [340, 118], [400, 142], [430, 204], [418, 272], [372, 336], [312, 388], [256, 412], [200, 388], [140, 336], [94, 272], [82, 204], [112, 142], [172, 118], [226, 134]]) },
  }

  function line(g, pts, width, color) {
    g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2])
    g.lineWidth = width; g.strokeStyle = color; g.lineCap = 'round'; g.stroke()
  }
  /** One pleat: a soft shadow with a lit edge beside it. */
  function fold(g, d, a, b, c) {
    line(g, [a, b, c], 13, rgba(d.shade, 0.16)); line(g, [a, b, c], 6, rgba(d.shade, 0.42))
    const s = p => [p[0] + 5, p[1] + 1]
    line(g, [s(a), s(b), s(c)], 3.5, rgba(d.light, 0.75))
  }
  /** Pleats twisting out from the top, like a real bun. */
  function swirl(g, d, x, y, n, reach) {
    for (let i = 0; i < n; i++) {
      const a = 0.12 + i / (n - 1) * (Math.PI - 0.24), r = reach * (0.78 + 0.22 * Math.sin(a))
      fold(g, d, [x + Math.cos(a) * 12, y + Math.sin(a) * 6 - 8], [x + Math.cos(a + 0.5) * r * 0.55, y + Math.sin(a + 0.5) * r * 0.42], [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.78])
    }
    g.fillStyle = rgba(d.shade, 0.35); g.beginPath(); g.ellipse(x, y - 12, 13, 7, 0, 0, TAU); g.fill()
  }
  const oval = (g, x, y, rx, ry, color, turn = 0) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); g.fill() }
  /** A puffy part (an ear, a leaf): a path shaded like the body. */
  function puff(g, path, base, shade, light, x, y, r) {
    const f = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.15)
    f.addColorStop(0, light); f.addColorStop(0.45, base); f.addColorStop(1, shade)
    g.fillStyle = f; g.fill(path)
  }
  const mirror = (g, draw) => { draw(1); g.save(); g.translate(512, 0); g.scale(-1, 1); draw(-1); g.restore() }
  const P = s => new Path2D(s)
  function sparkle(g, x, y, r, color) {
    g.fillStyle = color; g.beginPath(); g.moveTo(x, y - r)
    g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill()
  }

  // Decorations: `behind` is drawn before the body, `inside` is clipped to it, `front` goes on top.
  const DECO = {
    none: {},
    sear: { inside: (g, d, rand) => { const f = g.createLinearGradient(0, 356, 0, 404); f.addColorStop(0, 'rgba(160,84,22,0)'); f.addColorStop(1, 'rgba(136,64,14,.85)'); g.fillStyle = f; g.fillRect(0, 350, 512, 70); for (let i = 0; i < 26; i++) oval(g, 90 + rand() * 332, 384 + rand() * 20, 5 + rand() * 10, 3 + rand() * 4, 'rgba(110,48,10,.28)') } },
    peas: { front: g => { oval(g, 256, 174, 116, 27, '#DE8E62'); oval(g, 252, 168, 104, 20, '#F0AC82'); [[204, 168], [256, 160], [306, 170]].forEach(([x, y]) => { oval(g, x, y + 3, 19, 17, '#4E8A2E'); oval(g, x, y, 18, 16, '#7DBE4B'); oval(g, x - 5, y - 6, 6, 4, 'rgba(255,255,255,.7)') }) } },
    chive: { front: g => { line(g, [[204, 166], [256, 188], [308, 166]], 15, '#3F7D33'); line(g, [[204, 163], [256, 184], [308, 163]], 7, '#79B85A'); line(g, [[262, 178], [300, 196], [306, 232]], 8, '#4F9340'); line(g, [[254, 178], [226, 200], [230, 226]], 8, '#5EA34C') } },
    soup: { inside: g => { const f = g.createRadialGradient(256, 360, 10, 256, 350, 190); f.addColorStop(0, 'rgba(255,164,92,.5)'); f.addColorStop(1, 'rgba(255,164,92,0)'); g.fillStyle = f; g.fillRect(0, 0, 512, 512) } },
    fox: {
      behind: (g, d) => mirror(g, () => { puff(g, P('M118 210C104 150 108 96 124 82c22-6 76 42 98 74Z'), d.base, d.shade, d.light, 150, 140, 70); puff(g, P('M138 188c-8-36-6-62 2-72 14 0 40 26 54 46Z'), '#5A2C1C', '#3A1A10', '#7E4630', 158, 150, 40) }),
      inside: g => mirror(g, () => { g.fillStyle = '#FFF4E6'; g.fill(P('M60 300c60-26 120-10 196 44v90H60Z')) }),
    },
    fawn: {
      behind: (g, d) => mirror(g, () => { line(g, [[196, 150], [184, 112], [190, 76]], 12, '#8A5B38'); line(g, [[187, 108], [168, 98], [162, 78]], 10, '#8A5B38'); puff(g, P('M140 196C96 196 62 172 58 146c28-14 86-2 112 26Z'), d.base, d.shade, d.light, 108, 166, 56); puff(g, P('M134 184c-28 0-50-14-56-30 20-6 56 2 72 20Z'), '#F5C9BA', '#D99A88', '#FFE5DC', 110, 166, 36) }),
      inside: (g, d) => { [[176, 190], [214, 168], [256, 160], [300, 168], [338, 192], [234, 202], [282, 200], [124, 236], [390, 236]].forEach(([x, y], i) => oval(g, x, y, 11 - i % 3, 9 - i % 2, 'rgba(255,247,232,.9)')); oval(g, 256, 372, 120, 70, 'rgba(255,240,220,.6)') },
    },
    bunny: { behind: (g, d) => mirror(g, () => { puff(g, P('M168 186C128 120 128 34 160 24c36-4 62 80 58 146Z'), d.base, d.shade, d.light, 176, 100, 86); puff(g, P('M178 160c-24-46-26-104-10-114 18 0 34 62 32 106Z'), '#FFC4CF', '#E68FA2', '#FFE4E9', 182, 106, 58) }) },
    hedgehog: {
      behind: g => { for (const [r, c] of [[1.17, '#5F3F29'], [1.08, '#7E573A']]) { const p = []; for (let i = 0; i <= 34; i++) { const t = Math.PI * (1.08 - i / 34 * 1.16 + 0), k = i % 2 ? r : r * 0.88; p.push([256 + Math.cos(t) * 178 * k, 286 - Math.sin(t) * 160 * k]) } g.fillStyle = c; g.beginPath(); p.forEach(q => g.lineTo(...q)); g.fill() } },
      inside: g => { const p = []; for (let i = 0; i <= 26; i++) { const t = Math.PI * (1.06 - i / 26 * 1.12), k = i % 2 ? 1 : 0.8; p.push([256 + Math.cos(t) * 150 * k, 310 - Math.sin(t) * 118 * k]) } g.fillStyle = '#8F6443'; g.beginPath(); g.moveTo(40, 330); p.forEach(q => g.lineTo(...q)); g.lineTo(472, 330); g.lineTo(472, 60); g.lineTo(40, 60); g.fill(); for (let i = 0; i < 40; i++) { const a = Math.PI * (0.04 + (i * 0.618 % 1) * 0.92), r = 0.96 + (i % 5) * 0.045, x = 256 + Math.cos(a) * 156 * r, y = 306 - Math.sin(a) * 132 * r; line(g, [[x, y], [x + Math.cos(a) * 6, y - 7], [x + Math.cos(a) * 13, y - 15]], 5, i % 2 ? '#C39A72' : '#6C482E') } },
    },
    owl: {
      behind: (g, d) => mirror(g, () => puff(g, P('M126 206c-20-40-18-82-8-92 22 4 66 26 84 48Z'), d.base, d.shade, d.light, 150, 156, 60)),
      inside: (g, d) => { oval(g, 204, 280, 58, 58, '#EFE6F7'); oval(g, 308, 280, 58, 58, '#EFE6F7'); for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - r; i++) { const x = 256 + (i - (6 - r) / 2) * 30, y = 356 + r * 18; line(g, [[x - 9, y], [x, y + 12], [x + 9, y]], 5, 'rgba(239,230,247,.7)') } },
      face: { y: 282, wide: 52, beak: true },
    },
    frog: {
      behind: (g, d) => mirror(g, () => puff(g, P('M122 178a46 46 0 1 1 92 0Z M122 170h92v40h-92Z'), d.base, d.shade, d.light, 168, 168, 56)),
      front: () => {}, inside: g => { oval(g, 256, 386, 140, 66, 'rgba(236,250,205,.85)'); mirror(g, () => { oval(g, 112, 268, 14, 11, 'rgba(50,110,40,.3)'); oval(g, 134, 244, 9, 7, 'rgba(50,110,40,.3)') }) },
      face: { y: 172, wide: 88, mouthY: 296, big: true },
    },
    strawberry: {
      inside: (g) => { for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const x = 72 + i * 46 + (r % 2) * 23, y = 176 + r * 42; if (Math.hypot(x - 256, (y - 300) * 1.7) < 92) continue; g.save(); g.translate(x, y); oval(g, 0, 2, 5.5, 8, 'rgba(130,20,40,.35)'); oval(g, 0, 0, 5, 7.5, '#FFE28A'); g.restore() } },
      front: g => { ['M256 150c-30-34-66-34-96-14 24 20 60 32 96 24Z', 'M256 150c30-34 66-34 96-14-24 20-60 32-96 24Z', 'M250 152c-30 8-44 32-44 54 26-6 46-26 54-50Z', 'M262 152c30 8 44 32 44 54-26-6-46-26-54-50Z'].forEach(s => puff(g, P(s), '#5DAF4A', '#2F7A2D', '#A4DE88', 256, 160, 90)); line(g, [[256, 152], [256, 126], [272, 108]], 11, '#4B983C') },
    },
    dust: { inside: (g, d, rand) => { for (let i = 0; i < 130; i++) oval(g, 90 + rand() * 332, 130 + rand() * 170 * rand() + 20, 1.5 + rand() * 2.6, 1.5 + rand() * 2, 'rgba(86,122,40,.4)') } },
    drip: {
      inside: g => { const s = 'M40 60H472V236c-14 22-36 20-44-4-8-12-22-10-28 6-6 30-38 30-42 0-4-22-26-22-32-2-6 18-32 18-36-4-4-14-24-14-30 0-4 34-42 36-48 2-4-18-24-18-30 0-6 20-34 20-40-4-6-16-24-14-30 0-10 24-34 24-52 6Z'; g.save(); g.translate(0, 8); g.fillStyle = 'rgba(90,50,24,.3)'; g.fill(P(s)); g.restore(); const f = g.createLinearGradient(100, 120, 360, 280); f.addColorStop(0, '#A06A44'); f.addColorStop(0.5, '#6E4026'); f.addColorStop(1, '#4C2915'); g.fillStyle = f; g.fill(P(s)) },
      front: (g, d, rand) => { const c = ['#FF8FB1', '#FFD55E', '#7ED3F2', '#A8E07A']; for (let i = 0; i < 17; i++) { g.save(); g.translate(148 + rand() * 216, 152 + rand() * 60); g.rotate(rand() * 3); g.fillStyle = c[i % 4]; g.beginPath(); g.roundRect(-9, -3, 18, 6, 3); g.fill(); g.restore() } },
    },
    berry: { front: g => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.save(); g.translate(256 + Math.cos(a) * 24, 128 + Math.sin(a) * 11); g.rotate(a + Math.PI / 2); puff(g, P('M-13 8C-10-10-4-20 0-24 4-20 10-10 13 8Z'), '#46549F', '#27306E', '#8290DA', 0, -6, 22); g.restore() } oval(g, 256, 128, 16, 8, '#232B63') } },
    peach: { inside: g => { const f = g.createRadialGradient(352, 210, 10, 352, 220, 150); f.addColorStop(0, 'rgba(244,84,96,.6)'); f.addColorStop(1, 'rgba(244,84,96,0)'); g.fillStyle = f; g.fillRect(0, 0, 512, 512); line(g, [[256, 170], [246, 198], [252, 226]], 6, 'rgba(200,80,70,.4)') }, front: g => { puff(g, P('M258 164c6-50 50-78 106-70-6 48-50 82-106 70Z'), '#74BB55', '#3B8432', '#B8E79A', 306, 124, 62); line(g, [[262, 160], [296, 134], [342, 106]], 4, 'rgba(40,100,34,.5)') } },
    bee: {
      behind: g => mirror(g, () => { line(g, [[214, 150], [200, 112], [172, 96]], 8, '#5B3A12'); oval(g, 172, 94, 13, 13, '#5B3A12'); g.globalAlpha = 0.8; puff(g, P('M112 236C52 236 24 196 40 164c30-26 84 10 100 52Z'), '#E4F3FC', '#A9CBE0', '#FFFFFF', 84, 194, 66); g.globalAlpha = 1 }),
      inside: g => { g.lineWidth = 30; g.strokeStyle = 'rgba(92,56,18,.86)'; for (const y of [196, 372]) { g.beginPath(); g.moveTo(60, y - 8); g.quadraticCurveTo(256, y + 26, 452, y - 8); g.stroke() } },
    },
    unicorn: {
      behind: (g, d) => { mirror(g, () => { puff(g, P('M140 188c-16-36-14-70-4-82 24 8 58 34 72 58Z'), d.base, d.shade, d.light, 162, 146, 54); puff(g, P('M152 172c-10-24-10-42-4-50 14 6 34 22 42 38Z'), '#FFC9DF', '#EFA0C2', '#FFE6F0', 166, 146, 32) }); puff(g, P('M226 160 262 24l28 136Z'), '#FFD56B', '#D99A2B', '#FFF4C6', 256, 110, 74); for (let i = 0; i < 4; i++) line(g, [[232 + i * 6, 146 - i * 28], [258, 146 - i * 28], [284 - i * 5, 132 - i * 28]], 5, 'rgba(196,130,30,.55)') },
      front: g => { [['#FF9EC6', 'M262 148c50-22 128 4 142 78-46 2-76-20-88-46-20 0-46-10-54-32Z'], ['#B79BF5', 'M262 148c42-6 104 24 112 86-40-6-62-28-68-50-18-4-38-14-44-36Z'], ['#86D4F4', 'M258 148c30 4 74 32 76 80-34-8-50-26-54-44-12-6-22-18-22-36Z']].forEach(([c, s]) => puff(g, P(s), c, c, '#FFFFFF', 330, 180, 130)); puff(g, P('M256 148c-20 0-54 18-60 52 26 0 48-16 60-52Z'), '#FFC98A', '#F5A868', '#FFF0DC', 226, 172, 40) },
    },
    galaxy: { inside: (g, d, rand) => { [[170, 250, 120, '#E05FC0'], [350, 330, 130, '#3FA0F0'], [330, 200, 90, '#8E5BF0']].forEach(([x, y, r, c]) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, rgba(c, 0.75)); f.addColorStop(1, rgba(c, 0)); g.fillStyle = f; g.fillRect(0, 0, 512, 512) }); for (let i = 0; i < 90; i++) oval(g, 80 + rand() * 352, 110 + rand() * 300, 0.8 + rand() * 1.8, 0.8 + rand() * 1.8, `rgba(255,255,255,${0.4 + rand() * 0.6})`); [[138, 226, 15], [376, 246, 18], [340, 372, 12], [158, 364, 11]].forEach(([x, y, r]) => sparkle(g, x, y, r, '#FFF6C9')) } },
    rainbow: { inside: g => { ['#FF7A86', '#FFAF60', '#FFE06B', '#8FD98A', '#79C4F2', '#B79BF0'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 19; g.beginPath(); g.arc(256, 388, 214 - i * 18, Math.PI, TAU); g.stroke() }) } },
    moonlight: { inside: (g, d, rand) => { for (let i = 0; i < 30; i++) oval(g, 100 + rand() * 312, 190 + rand() * 210, 1.5 + rand() * 2, 1.5 + rand() * 2, 'rgba(255,255,255,.8)'); [[140, 330, 11], [380, 300, 14], [356, 376, 9]].forEach(([x, y, r]) => sparkle(g, x, y, r, '#FFFFFF')) }, front: g => { g.fillStyle = '#FFE48A'; g.fill(P('M262 196a30 30 0 1 0 24 48 24 24 0 0 1-24-48Z')) } },
    dragon: {
      behind: (g, d) => { mirror(g, () => { puff(g, P('M176 160c-28-22-40-58-34-92 26 10 56 42 66 78Z'), '#FFE3A3', '#D8A04A', '#FFF8DF', 176, 120, 50); puff(g, P('M108 266C58 270 22 236 20 192c20 10 34 8 44-2 6 16 18 20 34 12 0 14 14 22 30 20Z'), '#FF9A5C', '#D75E2C', '#FFD0A4', 78, 226, 68) }) },
      inside: g => { oval(g, 256, 392, 118, 74, '#FFEFBF'); for (let i = 0; i < 3; i++) line(g, [[160 + i * 8, 366 + i * 15], [256, 376 + i * 15], [352 - i * 8, 366 + i * 15]], 4, 'rgba(208,150,60,.45)'); mirror(g, () => { [[118, 238], [148, 206], [186, 188]].forEach(([x, y]) => line(g, [[x - 10, y], [x, y + 11], [x + 10, y]], 5, 'rgba(20,100,90,.4)')) }) },
      front: g => { [[-34, 20], [0, 27], [34, 20]].forEach(([x, h]) => puff(g, P(`M${256 + x - 16} 146q${16}-${h * 2.4} 32 0Z`), '#FF9A5C', '#D75E2C', '#FFD0A4', 256 + x, 132, 26)) },
    },
    bubbles: { inside: (g, d, rand) => { for (let i = 0; i < 26; i++) ring(g, 100 + rand() * 312, 160 + rand() * 226, 4 + rand() * 14) } },
    ocean: { inside: g => { oval(g, 256, 418, 190, 48, '#F7DFA8'); [[120, 372, '#4FA95C'], [146, 380, '#6CC476'], [394, 374, '#F0828E']].forEach(([x, y, c]) => { for (let i = -1; i < 2; i++) line(g, [[x + i * 9, y + 14], [x + i * 16, y - 14], [x + i * 7, y - 46 + Math.abs(i) * 14]], 7, c) }); [[164, 214, 1, '#FF9B4A'], [356, 206, -1, '#FFE05C'], [392, 312, -1, '#FF86B0']].forEach(([x, y, s, c]) => { g.save(); g.translate(x, y); g.scale(s, 1); g.fillStyle = c; g.fill(P('M-26 0C-16-18 14-18 24 0 14 18-16 18-26 0ZM-20 0-40-14v28Z')); oval(g, 12, -4, 3.5, 3.5, '#22323E'); g.restore() }); [[196, 180, 9], [212, 156, 6], [324, 170, 7], [110, 300, 8]].forEach(b => ring(g, ...b)) } },
    glitter: { inside: (g, d, rand) => { const c = ['#FFF', '#FFE27A', '#FFD0EC', '#C9F2FF']; for (let i = 0; i < 120; i++) { const x = 90 + rand() * 332, y = 120 + rand() * 280; g.save(); g.translate(x, y); g.rotate(rand() * 3); g.fillStyle = c[i % 4]; g.globalAlpha = 0.5 + rand() * 0.5; const s = 2 + rand() * 5; g.fillRect(-s / 2, -s / 2, s, s); g.restore() } [[140, 200, 16], [372, 190, 19], [320, 350, 13], [190, 340, 12]].forEach(([x, y, r]) => sparkle(g, x, y, r, '#FFFFFF')) } },
    citrus: { inside: g => { g.strokeStyle = 'rgba(255,240,205,.85)'; g.lineWidth = 9; g.beginPath(); g.ellipse(256, 276, 140, 112, 0, 0, TAU); g.stroke(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.35; line(g, [[256 + Math.cos(a) * 18, 276 + Math.sin(a) * 14], [256 + Math.cos(a) * 70, 276 + Math.sin(a) * 56], [256 + Math.cos(a) * 138, 276 + Math.sin(a) * 110]], 7, 'rgba(255,240,205,.7)') } } },
    sprinkles: { inside: (g, d, rand) => { const c = ['#FF5C8D', '#FFC62E', '#46B8EC', '#7CCB4E', '#A070E6']; for (let i = 0; i < 48; i++) { g.save(); g.translate(100 + rand() * 312, 210 + rand() * 190); g.rotate(rand() * 3); g.fillStyle = c[i % 5]; g.beginPath(); g.roundRect(-11, -3.5, 22, 7, 3.5); g.fill(); g.restore() } }, front: g => { line(g, [[206, 166], [256, 186], [306, 166]], 14, '#E2588F'); line(g, [[206, 163], [256, 182], [306, 163]], 6, '#FFB1CE') } },
    kiwi: { inside: g => { const f = g.createRadialGradient(256, 278, 10, 256, 278, 100); f.addColorStop(0, 'rgba(255,255,226,.95)'); f.addColorStop(0.45, 'rgba(255,255,220,.6)'); f.addColorStop(1, 'rgba(255,255,220,0)'); g.fillStyle = f; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = i % 2 ? 112 : 96; g.save(); g.translate(256 + Math.cos(a) * r, 278 + Math.sin(a) * r); g.rotate(a); oval(g, 0, 0, 8, 4, '#33330F'); g.restore() } } },
  }
  function ring(g, x, y, r) { oval(g, x, y, r, r, 'rgba(255,255,255,.2)'); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); oval(g, x - r * 0.35, y - r * 0.4, r * 0.25, r * 0.2, '#FFF') }

  const heartAt = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.9, y - r * 0.3, x - r * 0.8, y - r * 1.5, x, y - r * 0.45); g.bezierCurveTo(x + r * 0.8, y - r * 1.5, x + r * 1.9, y - r * 0.3, x, y + r); g.fill() }
  const starAt = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.5 : r, a = i / 10 * TAU - TAU / 4; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } g.closePath(); g.fill(); g.lineWidth = r * 0.25; g.strokeStyle = g.fillStyle; g.stroke() }
  /** One open eye at x, y. s: 1 or -1, so glints stay on the lit side. */
  function eye(g, kind, x, y, s, big, ink, glint) {
    if (kind === 'dots') return oval(g, x, y + 2, 8 * big, 9 * big, ink)
    if (kind === 'hearts') { g.fillStyle = '#F0446E'; heartAt(g, x, y, 17 * big); return oval(g, x - 7 * s, y - 7, 4, 3.5, '#FFF') }
    if (kind === 'stars') { g.fillStyle = '#C47A00'; starAt(g, x, y + 1.5, 20 * big); g.fillStyle = '#FFD23E'; starAt(g, x, y, 17 * big); return }
    if (kind === 'swirl') { g.strokeStyle = ink; g.lineWidth = 4.5; g.beginPath(); for (let i = 0; i <= 46; i++) { const a = i / 46 * TAU * 2.3, r = 1 + i / 46 * 18 * big; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) } g.stroke(); return }
    const k = kind === 'big' ? 1.42 : 1
    oval(g, x, y, 14 * big * k, 17 * big * k, ink)
    oval(g, x - 5 * s * k, y - 7 * k, 5.5 * k, 6.5 * k, glint); oval(g, x + 5 * s * k, y + 7 * k, 2.8 * k, 2.8 * k, glint)
    if (kind === 'big') sparkle(g, x + 6 * s, y - 3, 7, glint)
    if (kind === 'lashes') { g.strokeStyle = ink; g.lineWidth = 5; for (const [a, b] of [[-0.35, 13], [-0.85, 14], [-1.35, 11]]) { const cx = -Math.cos(a), cy = Math.sin(a); g.beginPath(); g.moveTo(x + cx * 13, y + cy * 15); g.lineTo(x + cx * (13 + b), y + cy * (15 + b)); g.stroke() } }
    if (kind === 'sleepy') { g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 17 * big, y - 3); g.lineTo(x + 17 * big, y - 3); g.stroke() }
  }

  // Hats, drawn with the point they sit on at 0, 0. Glasses and headphones go by the face instead.
  const HATS = {
    bow: g => { mirrorAt(g, () => puff(g, P('M-6 0C-30-36-74-40-78-14c-2 26 34 38 72 14Z'), '#FF5F8A', '#C22D5A', '#FFB3C8', -44, -8, 44)); puff(g, P('M-15-14a15 17 0 1 0 30 0 15 17 0 1 0-30 0Z'), '#FF7FA2', '#C93A66', '#FFD3DF', 0, -12, 18) },
    flower: g => { for (let i = 0; i < 6; i++) { g.save(); g.translate(0, -16); g.rotate(i / 6 * TAU); puff(g, P('M0-6C-24-14-20-46 0-46S24-14 0-6Z'), '#F3E9FB', '#B79AD6', '#FFFFFF', 0, -28, 24); g.restore() } puff(g, P('M-14-16a14 14 0 1 0 28 0 14 14 0 1 0-28 0Z'), '#FFC93C', '#D9901A', '#FFF0B0', 0, -16, 15) },
    sprout: g => { line(g, [[0, 6], [-3, -20], [2, -40]], 9, '#4B983C'); puff(g, P('M2-38C-12-66-46-70-62-54-54-30-26-24 2-38Z'), '#74C255', '#3B8432', '#BDEB9E', -30, -50, 34); puff(g, P('M2-38C10-74 44-86 66-74 62-44 34-28 2-38Z'), '#83CF60', '#3B8432', '#CDF3AF', 34, -58, 36) },
    party: g => { const c = P('M-46 6 0-98 46 6Q0 22-46 6Z'); puff(g, c, '#54B4F2', '#2369B8', '#BFE5FF', -4, -34, 66); g.save(); g.clip(c); for (let i = 0; i < 4; i++) line(g, [[-60, 0 - i * 34], [0, 10 - i * 34], [60, -26 - i * 34]], 10, '#FFE15A'); g.restore(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; oval(g, Math.cos(a) * 11, -98 + Math.sin(a) * 11, 8, 8, i % 2 ? '#FF6B95' : '#FF93B2') } oval(g, 0, -98, 10, 10, '#FF7FA3') },
    beanie: g => { puff(g, P('M-72 8C-76-74 76-74 72 8Z'), '#EF6A5A', '#A8322B', '#FFB5A6', 0, -24, 76); for (let i = -2; i < 3; i++) line(g, [[i * 25, 2], [i * 21, -28], [i * 9, -54]], 4, 'rgba(120,24,20,.3)'); puff(g, P('M-80 0q0-14 14-14H66q14 0 14 14v10q0 14-14 14H-66q-14 0-14-14Z'), '#FFF3E6', '#D2B79E', '#FFFFFF', 0, 2, 80); for (let i = -6; i < 7; i++) line(g, [[i * 11, -6], [i * 11, 4], [i * 11, 16]], 3, 'rgba(160,120,90,.35)'); puff(g, P('M-20-62a20 20 0 1 0 40 0 20 20 0 1 0-40 0Z'), '#FFF3E6', '#D2B79E', '#FFFFFF', 0, -62, 21) },
    mushroom: g => { puff(g, P('M-96 10C-104-88 104-88 96 10 60 28-60 28-96 10Z'), '#EE4B4B', '#9E1F2C', '#FFA79C', 0, -30, 100); [[-48, -18, 15], [2, -44, 17], [52, -14, 14], [18, -2, 8], [-20, 2, 7]].forEach(([x, y, r]) => oval(g, x, y, r, r * 0.82, '#FFF6EA')) },
    chef: g => { puff(g, P('M-50 4C-96-14-86-70-44-64-32-98 32-98 44-64 86-70 96-14 50 4Z'), '#FFFFFF', '#C3BACB', '#FFFFFF', 0, -36, 90); [-24, 0, 24].forEach(x => line(g, [[x, -6], [x * 1.1, -28], [x * 1.3, -44]], 4, 'rgba(130,115,150,.3)')); puff(g, P('M-54-6h108v24q-54 16-108 0Z'), '#F4F0F8', '#BDB3C8', '#FFFFFF', 0, 4, 60) },
    crown: g => { puff(g, P('M-62 12-72-54-36-24 0-76 36-24 72-54 62 12Q0 30-62 12Z'), '#FFC93C', '#B87310', '#FFF6C0', -6, -20, 80); [[-72, -56], [0, -78], [72, -56]].forEach(([x, y]) => { oval(g, x, y, 9, 9, '#E89A1C'); oval(g, x - 2, y - 2, 5, 5, '#FFF3B0') }); [[-34, '#4FB8F0'], [0, '#F0508A'], [34, '#63CB72']].forEach(([x, c]) => { oval(g, x, 0, 9, 10, c); oval(g, x - 3, -4, 3, 3, 'rgba(255,255,255,.8)') }) },
    halo: g => { for (const [w, c] of [[24, 'rgba(255,226,120,.3)'], [13, '#F6B92C'], [6, '#FFF4BE']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, -46, 62, 18, 0, 0, TAU); g.stroke() } },
    wizard: g => { puff(g, P('M-50 4C-34-40-18-84 34-104 20-78 40-46 52 4Z'), '#6B4FD0', '#33207E', '#B7A3FF', -4, -34, 74); starAt(set(g, '#FFE15A'), -8, -26, 11); starAt(set(g, '#FFE15A'), 20, -58, 7); starAt(set(g, '#FFE15A'), 26, -14, 6); puff(g, P('M-100 8C-64-14 64-14 100 8 60 30-60 30-100 8Z'), '#7B5FE0', '#33207E', '#C4B4FF', 0, 6, 100); line(g, [[-50, 0], [0, 12], [52, 0]], 9, '#FFCB45') },
  }
  const set = (g, c) => { g.fillStyle = c; return g }
  const mirrorAt = (g, draw) => { draw(); g.save(); g.scale(-1, 1); draw(); g.restore() }
  function hat(g, d) {
    const f = faceOf(d)
    if (d.hat === 'glasses') return mirror(g, () => { const x = 256 - f.wide; oval(g, x, f.y, 37, 35, 'rgba(255,255,255,.2)'); g.strokeStyle = '#5A3A8C'; g.lineWidth = 7; g.beginPath(); g.ellipse(x, f.y, 37, 35, 0, 0, TAU); g.moveTo(x + 36, f.y - 5); g.quadraticCurveTo(250, f.y - 14, 257, f.y - 12); g.stroke(); line(g, [[x - 22, f.y - 10], [x - 16, f.y - 20], [x - 6, f.y - 23]], 4, 'rgba(255,255,255,.85)') })
    const [x, y] = d.hatAt || SHAPES[d.shape].hat
    if (d.hat === 'headphones') { const side = { mochi: 92, star: 116, purse: 96, moon: 78 }[d.shape] || 98, ey = Math.max(250, f.y - 26); for (const [w, c] of [[20, '#3B4468'], [8, '#7C88BD']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(side, ey); g.bezierCurveTo(side + 6, y - 70, 506 - side, y - 70, 512 - side, ey); g.stroke() } return mirror(g, () => puff(g, P(`M${side - 24} ${ey - 6}q0-38 24-38 26 0 26 38v24q0 38-26 38-24 0-24-38Z`), '#FF7FA3', '#B93A66', '#FFD0DE', side, ey + 4, 46)) }
    if (!HATS[d.hat]) return
    g.save(); g.translate(x, y); g.rotate(d.hatAt ? d.hatAt[2] : d.hat === 'halo' ? 0 : 0.06); HATS[d.hat](g); g.restore()
  }
  const faceOf = d => ({ y: SHAPES[d.shape].face, wide: 54, ...(DECO[d.deco || 'none'].face || {}) })

  /** mood: 'idle', 'blink', 'squish' (being pressed) or 'happy'. */
  function face(g, d, mood) {
    const f = faceOf(d), dark = d.dark && !d.pale
    const ink = dark ? '#FFF6E2' : '#3B2320', my = f.mouthY || f.y + 24, big = f.big ? 1.25 : 1
    mirror(g, side => {
      const x = 256 - f.wide, y = f.y
      if (f.big) oval(g, x, y, 28, 28, '#FFFFFF')
      oval(g, 256 - 92, my + 2, 25, 15, dark ? 'rgba(255,130,190,.5)' : 'rgba(255,96,112,.36)')
      g.strokeStyle = f.big ? '#3B2320' : ink; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'
      if (mood === 'idle') {
        eye(g, d.eyes || 'round', x, y, side, big, f.big ? '#3B2320' : ink, dark && !f.big ? '#4B3A93' : '#FFF')
      } else if (mood === 'blink') { g.beginPath(); g.moveTo(x - 14, y); g.quadraticCurveTo(x, y + 9, x + 14, y); g.stroke() }
      else if (mood === 'squish') { g.beginPath(); g.moveTo(x - 12, y - 12); g.lineTo(x + 11, y); g.lineTo(x - 12, y + 12); g.stroke() }
      else { g.beginPath(); g.moveTo(x - 15, y + 5); g.quadraticCurveTo(x, y - 17, x + 15, y + 5); g.stroke() }
    })
    if (f.beak) { puff(g, P(`M240 ${f.y + 12}h32l-16 26Z`), '#FFB84A', '#D77F14', '#FFE3A8', 256, f.y + 20, 20); return }
    g.strokeStyle = ink; g.lineWidth = 7
    if (mood === 'squish') { oval(g, 256, my + 4, 9, 11, dark ? ink : '#7E2B33') }
    else if (mood === 'happy') { g.fillStyle = dark ? ink : '#7E2B33'; g.beginPath(); g.moveTo(234, my - 5); g.quadraticCurveTo(256, my + 44, 278, my - 5); g.closePath(); g.fill(); oval(g, 256, my + 13, 9, 5, '#FF8E98') }
    else { g.beginPath(); g.moveTo(240, my - 2); g.quadraticCurveTo(248, my + 10, 256, my); g.quadraticCurveTo(264, my + 10, 272, my - 2); g.stroke() }
  }

  /** Paints a whole dumpling, `size` pixels square. */
  function paint(g, d, size, mood) {
    const shape = SHAPES[d.shape], body = shape.path(), deco = DECO[d.deco || 'none'], rand = seeded(d.id)
    g.save(); g.clearRect(0, 0, size, size); g.scale(size / 512, size / 512)
    if (deco.behind) deco.behind(g, d, rand)
    g.save(); g.clip(body)
    // Light from the upper left, deeper color round the lower edge.
    let f = g.createRadialGradient(196, 196, 20, 250, 270, 226)
    const a = d.clear ? 0.86 : 1
    f.addColorStop(0, rgba(d.light, a)); f.addColorStop(0.42, rgba(d.base, a)); f.addColorStop(0.8, rgba(d.base, a)); f.addColorStop(1, rgba(d.shade, d.clear ? 0.95 : 1))
    g.fillStyle = f; g.fillRect(0, 0, 512, 512)
    if (d.sheen) { // pearl, gold and rainbow: bands of color slanting across
      f = g.createLinearGradient(90, 130, 420, 410); d.sheen.forEach((c, i) => f.addColorStop(i / (d.sheen.length - 1), rgba(c, d.strong ? 0.88 : 0.55))); g.fillStyle = f; g.fillRect(0, 0, 512, 512)
    }
    if (deco.inside) deco.inside(g, d, rand)
    if (shape.folds) shape.folds(g, d)
    // The edge turns away from the light: soft inside shadow, then a thin glow, like light through dough.
    g.lineJoin = 'round'
    for (const [w, al] of [[64, 0.09], [42, 0.1], [22, 0.12]]) { g.save(); g.translate(-7, -10); g.strokeStyle = rgba(d.shade, al); g.lineWidth = w; g.stroke(body); g.restore() }
    f = g.createLinearGradient(0, 330, 0, 412); f.addColorStop(0, rgba(d.shade, 0)); f.addColorStop(1, rgba(d.shade, 0.5)); g.fillStyle = f; g.fillRect(0, 320, 512, 110)
    g.strokeStyle = rgba(d.light, 0.55); g.lineWidth = 7; g.stroke(body)
    g.restore()
    if (deco.front) deco.front(g, d, rand)
    // Shine.
    const gloss = d.clear ? 0.85 : d.feel === 'foam' ? 0.42 : 0.62, top = d.shape === 'heart' ? 172 : d.shape === 'star' ? 196 : 222
    g.save(); g.clip(body); g.filter = 'none'
    f = g.createRadialGradient(146, top, 2, 150, top + 6, 46); f.addColorStop(0, `rgba(255,255,255,${gloss})`); f.addColorStop(0.45, `rgba(255,255,255,${gloss * 0.55})`); f.addColorStop(1, 'rgba(255,255,255,0)')
    g.save(); g.translate(150, top); g.rotate(-0.7); g.scale(1.35, 0.72); g.translate(-150, -top); g.fillStyle = f; g.fillRect(60, top - 90, 180, 180); g.restore()
    if (d.clear || d.feel === 'jelly') { oval(g, 132, top + 38, 7, 10, `rgba(255,255,255,${gloss * 0.8})`, 0.3); f = g.createRadialGradient(352, 372, 4, 340, 366, 80); f.addColorStop(0, 'rgba(255,255,255,.42)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(240, 280, 200, 140) }
    g.restore()
    face(g, d, mood || 'idle')
    hat(g, d)
    g.restore()
  }
  /** Only the outline, for dumplings not found yet. */
  function shadow(g, d, size, color) {
    g.save(); g.clearRect(0, 0, size, size); g.scale(size / 512, size / 512); g.fillStyle = color; g.fill(SHAPES[d.shape].path()); g.restore()
  }
  const outline = d => SHAPES[d.shape].path()
  const faceY = d => (DECO[d.deco || 'none'].face || {}).mouthY || SHAPES[d.shape].face

  /** A dumpling to draw and squish, from its traits (traits.js). */
  function build(t) {
    const kind = byId[t.kind], color = root.Traits.find(root.Traits.SETS.color, t.color), own = t.color === 'own'
    return { ...kind, ...(own ? {} : { base: color.base, shade: color.shade, light: color.light, dark: !!color.dark, sheen: color.sheen, strong: color.strong }), eyes: t.eyes, hat: t.hat, fx: t.fx, feel: t.feel }
  }
  /** Just a hat or a pair of eyes, for the trait book. */
  function part(g, what, id, size) {
    g.save(); g.clearRect(0, 0, size, size)
    if (what === 'eyes') { g.scale(size / 120, size / 120); eye(g, id, 38, 60, 1, 1, '#3B2320', '#FFF'); g.translate(120, 0); g.scale(-1, 1); eye(g, id, 38, 60, -1, 1, '#3B2320', '#FFF') }
    else if (id === 'glasses' || id === 'headphones') { const w = id === 'glasses' ? 300 : 440; g.scale(size / w, size / w); g.translate(w / 2 - 256, id === 'glasses' ? -142 : 30); hat(g, { shape: 'mochi', hat: id }) }
    else { g.translate(size / 2, size * 0.72); g.scale(size / 230, size / 230); HATS[id](g) }
    g.restore()
  }

  const api = { build, part, BASKETS, LIST, byId, paint, shadow, outline, faceY }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.Dumplings = api
})(typeof window === 'undefined' ? globalThis : window)

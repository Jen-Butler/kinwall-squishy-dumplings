// The effects that float round a dumpling, and burst out when it's squished. Little pictures are
// drawn once each and then moved about, so even a small computer keeps up.
;(function () {
  const TAU = Math.PI * 2
  const heart = (g, s) => { g.beginPath(); g.moveTo(0, s * 0.8); g.bezierCurveTo(-s * 1.5, -s * 0.3, -s * 0.6, -s * 1.2, 0, -s * 0.35); g.bezierCurveTo(s * 0.6, -s * 1.2, s * 1.5, -s * 0.3, 0, s * 0.8); g.fill() }
  const star = (g, s) => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.48 : s, a = i / 10 * TAU - TAU / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.closePath(); g.lineJoin = 'round'; g.lineWidth = s * 0.3; g.strokeStyle = g.fillStyle; g.stroke(); g.fill() }
  const DRAW = {
    bubbles(g, c) { g.fillStyle = 'rgba(150,205,245,.28)'; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.fill(); g.strokeStyle = c; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(-9, -10, 6, 4, -0.7, 0, TAU); g.fill() },
    petals(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-24, 4, -16, -22, -4, -22); g.lineTo(0, -15); g.lineTo(4, -22); g.bezierCurveTo(16, -22, 24, 4, 0, 22); g.fill() },
    hearts(g, c) { g.fillStyle = c; heart(g, 20); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-10, -10, 4, 3, -0.6, 0, TAU); g.fill() },
    confetti(g, c) { g.fillStyle = c; g.beginPath(); g.roundRect(-8, -14, 16, 28, 4); g.fill() },
    snow(g, c) { g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -22); g.moveTo(-6, -18); g.lineTo(0, -12); g.lineTo(6, -18); g.stroke() } },
    fireflies(g, c) { const f = g.createRadialGradient(0, 0, 1, 0, 0, 30); f.addColorStop(0, '#FFFFE6'); f.addColorStop(0.18, c); f.addColorStop(0.45, c + '66'); f.addColorStop(1, c + '00'); g.fillStyle = f; g.fillRect(-32, -32, 64, 64) },
    notes(g, c) { g.fillStyle = g.strokeStyle = c; g.beginPath(); g.ellipse(-8, 15, 9, 7, -0.4, 0, TAU); g.fill(); g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 13); g.lineTo(0, -20); g.quadraticCurveTo(6, -8, 14, -4); g.stroke() },
    butterflies(g, c) { g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 13, -8, 13, 11, s * 0.6, 0, TAU); g.fill(); g.beginPath(); g.ellipse(s * 10, 10, 9, 9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(s * 15, -9, 4, 0, TAU); g.fill(); g.fillStyle = c } g.fillStyle = '#4A3040'; g.beginPath(); g.roundRect(-2.5, -13, 5, 28, 3); g.fill() },
    orbit(g, c) { g.fillStyle = c; star(g, 18) },
    aurora(g, c) { g.fillStyle = c; star(g, 14) },
  }
  const PASTEL = ['#FF7FA5', '#FFB84D', '#F2D13C', '#6CC98B', '#5FB4F0', '#A884EE']
  // way: up, down, wander (drift about) or round (circle the dumpling). n: how many at once.
  const HOW = {
    bubbles: { way: 'up', n: 12, colors: ['#8CC8F0', '#A9B8F5', '#8FDCD8'], size: [12, 34] },
    petals: { way: 'down', n: 12, colors: ['#FFB3CB', '#FF93B6', '#FFD0DE'], size: [15, 28], spin: 1.2 },
    hearts: { way: 'up', n: 10, colors: ['#FF6F91', '#FF9BB3', '#E8507A'], size: [15, 30] },
    confetti: { way: 'down', n: 18, colors: PASTEL, size: [10, 18], spin: 3 },
    snow: { way: 'down', n: 16, colors: ['#8DBCE6', '#B5D3EE', '#A5C4F2'], size: [11, 24], spin: 0.5 },
    fireflies: { way: 'wander', n: 12, colors: ['#F0C419', '#C6DB3A'], size: [28, 54], glow: true },
    notes: { way: 'up', n: 9, colors: PASTEL, size: [22, 36] },
    butterflies: { way: 'wander', n: 5, colors: ['#5FA8F0', '#FF9340', '#C27BEA'], size: [30, 46], flap: true },
    orbit: { way: 'round', n: 9, colors: ['#FFC933', '#FFDF7A', '#FFAE2B'], size: [20, 34], spin: 1 },
    aurora: { way: 'round', n: 12, colors: PASTEL, size: [16, 26], spin: 1 },
  }
  const pictures = {}
  function picture(id, i) {
    const key = id + i
    if (!pictures[key]) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); g.scale(2, 2); DRAW[id](g, HOW[id].colors[i]); pictures[key] = c }
    return pictures[key]
  }
  const rnd = (a, b) => a + Math.random() * (b - a)

  class Effect {
    constructor(canvas) { this.canvas = canvas; this.g = canvas.getContext('2d'); this.bits = []; this.id = 'none'; this.still = false }
    set(id) { this.id = HOW[id] ? id : 'none'; this.bits = []; this.clear(); if (HOW[id]) for (let i = 0; i < HOW[id].n; i++) this.bits.push(this.make(i, true)) }
    clear() { this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, this.canvas.width, this.canvas.height) }
    resize() { const b = this.canvas.getBoundingClientRect(), dpr = Math.min(1.5, window.devicePixelRatio || 1); this.w = b.width; this.h = b.height; this.dpr = dpr; this.canvas.width = Math.max(1, Math.round(b.width * dpr)); this.canvas.height = Math.max(1, Math.round(b.height * dpr)) }
    make(i, anywhere) {
      const h = HOW[this.id]
      return { pic: Math.floor(Math.random() * h.colors.length), size: rnd(...h.size), x: rnd(0.04, 0.96), y: anywhere ? rnd(0, 1) : h.way === 'up' ? 1.08 : -0.08, v: rnd(0.05, 0.11), t: rnd(0, 9), turn: rnd(-3, 3), i, burst: 0 }
    }
    /** A squish at (x, y) on the canvas: some fly out from there. */
    burst(x, y) {
      if (!HOW[this.id] || this.still) return
      while (this.bits.filter(b => b.burst).length > 22) this.bits.splice(this.bits.findIndex(b => b.burst), 1)
      for (let k = 0; k < 7; k++) { const a = rnd(0, TAU), v = rnd(110, 280); this.bits.push({ ...this.make(0, true), size: rnd(...HOW[this.id].size) * 0.85, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, burst: 1 }) }
    }
    draw(dt) {
      const h = HOW[this.id]
      if (!h) return
      const { g, w, dpr } = this, H = this.h
      if (this.still) dt = 0
      this.clear()
      this.bits = this.bits.filter(b => !b.burst || b.t < 100)
      for (const b of this.bits) {
        b.t += dt
        let x, y, alpha = 1, size = b.size * Math.min(1.5, Math.max(0.75, H / 520))
        if (b.burst) {
          b.burst -= dt * 1.15; if (b.burst <= 0) { b.t = 100; continue }
          b.px += b.vx * dt; b.py += b.vy * dt; b.vy += 260 * dt; x = b.px; y = b.py; alpha = Math.min(1, b.burst * 2)
        } else if (h.way === 'round') {
          const a = b.i / h.n * TAU + b.t * 0 + (this.turn || 0), r = Math.min(w * 0.46, H * 0.46)
          x = w / 2 + Math.cos(a) * r; y = H / 2 + Math.sin(a) * r * (0.9 + 0.06 * Math.sin(b.t * 2)); size *= 0.85 + 0.2 * Math.sin(b.t * 2.4)
        } else if (h.way === 'wander') {
          x = (b.x + 0.11 * Math.sin(b.t * 0.5 + b.i) + 0.03 * Math.sin(b.t * 1.7)) * w; y = (b.y + 0.12 * Math.cos(b.t * 0.42 + b.i * 2)) * H; if (h.glow) alpha = 0.35 + 0.65 * Math.abs(Math.sin(b.t * 0.9 + b.i))
        } else {
          b.y += (h.way === 'up' ? -b.v : b.v) * dt
          if (b.y < -0.09 || b.y > 1.09) Object.assign(b, this.make(b.i), { t: b.t })
          x = (b.x + 0.025 * Math.sin(b.t * 1.3)) * w; y = b.y * H; alpha = Math.min(1, b.y * 6 + 0.5, (1 - b.y) * 6 + 0.5)
        }
        g.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr); g.globalAlpha = Math.max(0, Math.min(1, alpha))
        if (h.spin) g.rotate(b.turn + b.t * h.spin * (b.i % 2 ? 1 : -1)); else g.rotate(Math.sin(b.t * 1.4) * 0.2)
        if (h.flap) g.scale(0.35 + 0.65 * Math.abs(Math.sin(b.t * 7)), 1)
        g.drawImage(picture(this.id, b.pic), -size / 2, -size / 2, size, size)
      }
      this.turn = (this.turn || 0) + dt * 0.35; g.globalAlpha = 1
    }
    /** A few of them, not moving, for small pictures. */
    static hint(g, id, size) {
      if (!HOW[id]) return
      const spots = [[0.12, 0.2, 0.15], [0.88, 0.26, 0.17], [0.08, 0.6, 0.11], [0.93, 0.66, 0.12], [0.76, 0.09, 0.1]]
      spots.forEach(([x, y, s], i) => { const p = picture(id, i % HOW[id].colors.length), z = s * size * (HOW[id].glow ? 1.7 : 1.15); g.drawImage(p, x * size - z / 2, y * size - z / 2, z, z) })
    }
    static icon(g, id, size) { g.drawImage(picture(id, 0), size * 0.12, size * 0.12, size * 0.76, size * 0.76) }
  }
  window.Effect = Effect
})()

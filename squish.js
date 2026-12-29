// The squish: a dumpling's picture on a springy grid. Fingers push the grid's points aside and down;
// springs bring them back, each dumpling in its own way. Drawn with WebGL, or, without it, as a
// plain picture that squashes.
;(function (root) {
  const N = 26, V = N + 1 // grid cells and points per side
  // pull: how hard the springs bring it back; drag: how fast the wobble dies; link: how much one
  // point's wobble moves its neighbors; stretch: how far it can be pulled.
  const FEELS = {
    foam: { pull: 26, drag: 10.5, link: 50, stretch: 0.34 }, // rises back slowly
    mochi: { pull: 95, drag: 10, link: 90, stretch: 0.62 }, // stretchy, a little bounce
    jelly: { pull: 190, drag: 4.6, link: 150, stretch: 0.42 }, // wobbles
  }

  class Body {
    constructor(feel) {
      this.feel = FEELS[feel] || FEELS.foam
      this.still = false
      const n = V * V
      this.rx = new Float32Array(n); this.ry = new Float32Array(n)
      for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz']) this[k] = new Float32Array(n) // moved from rest, and speed
      for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { this.rx[j * V + i] = i / N * 2 - 1; this.ry[j * V + i] = j / N * 2 - 1 }
      this.fingers = new Map()
    }
    press(id, x, y) { this.fingers.set(id, { sx: x, sy: y, x, y, p: 0.45, held: 0, far: 0 }) }
    move(id, x, y) { const f = this.fingers.get(id); if (f) { f.x = x; f.y = y; f.far = Math.max(f.far, Math.hypot(x - f.sx, y - f.sy)) } }
    release(id) { const f = this.fingers.get(id); this.fingers.delete(id); return f }
    step(dt) {
      const steps = Math.max(1, Math.ceil(dt * 120)), h = dt / steps
      for (let s = 0; s < steps; s++) this.sub(h)
    }
    sub(h) {
      const { pull, drag, link, stretch } = this.feel, fs = [...this.fingers.values()], on = fs.length > 0
      let total = 0
      for (const f of fs) {
        f.held += h; f.p += (1 - f.p) * Math.min(1, h * 7); total += f.p
        const dx = f.x - f.sx, dy = f.y - f.sy, len = Math.hypot(dx, dy), k = len > 1e-4 ? stretch * Math.tanh(len / stretch) / len : 0
        f.dx = dx * k; f.dy = dy * k // pulled less and less the further it goes
      }
      total = Math.min(1.5, total)
      const k = on ? 420 : pull, c = this.still ? 2 * Math.sqrt(k) : on ? 30 : drag
      const { x, y, z, vx, vy, vz, rx, ry } = this
      for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
        const a = j * V + i, qx = rx[a], qy = ry[a]
        let tx = qx * 0.1 * total, ty = (qy - 0.14) * 0.07 * total, tz = 0
        for (const f of fs) {
          const ex = qx - f.sx, ey = qy - f.sy, r = Math.hypot(ex, ey) + 1e-5
          const pulled = Math.exp(-(r / 0.46) * (r / 0.46)), u = r / 0.36, out = 0.13 * f.p * Math.exp(0.5 - 0.5 * u * u) * u / r
          tx += f.dx * pulled + ex * out; ty += f.dy * pulled + ey * out
          const ridge = (r - 0.42) / 0.17
          tz += f.p * (-Math.exp(-(r / 0.27) * (r / 0.27)) + 0.32 * Math.exp(-ridge * ridge))
        }
        const l = i ? a - 1 : a, rt = i < N ? a + 1 : a, t = j ? a - V : a, b = j < N ? a + V : a
        vx[a] += h * (k * (tx - x[a]) + link * (x[l] + x[rt] + x[t] + x[b] - 4 * x[a]) - c * vx[a])
        vy[a] += h * (k * (ty - y[a]) + link * (y[l] + y[rt] + y[t] + y[b] - 4 * y[a]) - c * vy[a])
        vz[a] += h * (k * (tz - z[a]) + link * (z[l] + z[rt] + z[t] + z[b] - 4 * z[a]) - c * vz[a])
      }
      for (let a = 0; a < x.length; a++) { x[a] += h * vx[a]; y[a] += h * vy[a]; z[a] += h * vz[a] }
    }
    /** The most any point is away from rest. */
    size() { let m = 0; for (let a = 0; a < this.x.length; a++) m = Math.max(m, Math.abs(this.x[a]), Math.abs(this.y[a]), Math.abs(this.z[a])); return m }
  }

  const MOODS = ['idle', 'blink', 'squish', 'happy']
  const VERT = `attribute vec2 pos; attribute vec2 uv; attribute vec2 lit; uniform vec4 fit; varying vec2 vUv; varying vec2 vLit;
    void main() { vUv = uv; vLit = lit; gl_Position = vec4(pos * fit.xy + fit.zw, 0.0, 1.0); }`
  const FRAG = `precision mediump float; uniform sampler2D tex; uniform vec3 deep; varying vec2 vUv; varying vec2 vLit;
    void main() { vec4 c = texture2D(tex, vUv); float s = clamp(vLit.x, -0.62, 0.3);
      c.rgb = mix(c.rgb, deep * c.a, max(-s, 0.0)); c.rgb += (c.a - c.rgb) * (max(s, 0.0) + min(vLit.y, 0.3)); gl_FragColor = c; }`

  class Stage {
    /** canvas fills its box; the dumpling sits in the middle. */
    constructor(canvas) {
      this.canvas = canvas; this.still = false; this.d = null; this.body = null; this.mood = 'idle'
      this.pictures = MOODS.map(() => document.createElement('canvas'))
      const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
      if (gl) { this.gl = gl; this.setup() } else this.flat = canvas.getContext('2d')
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true })
      canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.setup(); if (this.d) this.show(this.d, true) })
    }
    setup() {
      const gl = this.gl, prog = gl.createProgram()
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s) }
      gl.linkProgram(prog); gl.useProgram(prog)
      this.at = { fit: gl.getUniformLocation(prog, 'fit'), deep: gl.getUniformLocation(prog, 'deep') }
      const idx = new Uint16Array(N * N * 6), uv = new Float32Array(V * V * 2)
      let k = 0
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * V + i; idx.set([a, a + 1, a + V, a + 1, a + V + 1, a + V], k); k += 6 }
      for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { uv[(j * V + i) * 2] = i / N; uv[(j * V + i) * 2 + 1] = j / N }
      const bind = (name, data, usage) => { const b = gl.createBuffer(), l = gl.getAttribLocation(prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); return b }
      bind('uv', uv, gl.STATIC_DRAW)
      this.pos = new Float32Array(V * V * 2); this.lit = new Float32Array(V * V * 2)
      this.posBuf = bind('pos', this.pos, gl.DYNAMIC_DRAW); this.litBuf = bind('lit', this.lit, gl.DYNAMIC_DRAW)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW)
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      this.textures = MOODS.map(() => gl.createTexture())
      // The soft shadow it sits on.
      const c = document.createElement('canvas'); c.width = c.height = 128
      const g = c.getContext('2d'), f = g.createRadialGradient(64, 64, 4, 64, 64, 62)
      f.addColorStop(0, 'rgba(50,28,16,.42)'); f.addColorStop(0.5, 'rgba(50,28,16,.2)'); f.addColorStop(1, 'rgba(50,28,16,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128)
      this.shadow = gl.createTexture(); this.upload(this.shadow, c)
    }
    upload(tex, canvas) {
      const gl = this.gl
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }
    show(d, keep) {
      this.d = d; this.resize()
      if (!keep || !this.body) this.body = new Body(d.feel)
      this.body.still = this.still
      this.outline = root.Dumplings.outline(d)
      const size = this.side > 620 ? 1024 : 512
      MOODS.forEach((m, i) => { const c = this.pictures[i]; c.width = c.height = size; root.Dumplings.paint(c.getContext('2d'), d, size, m); if (this.gl && !this.lost) this.upload(this.textures[i], c) })
      this.pictureSize = size
    }
    resize() {
      const box = this.canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1)
      const w = Math.max(1, Math.round(box.width * dpr)), h = Math.max(1, Math.round(box.height * dpr))
      if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h }
      // The picture is wider than the body, so it may run a little past the box's sides.
      this.side = Math.min(w * 1.12, h * 1.02, 1000 * dpr); this.box = box; this.dpr = dpr
    }
    /** A place on the page as a place on the dumpling's picture, -1 to 1 each way. */
    place(px, py) {
      const b = this.canvas.getBoundingClientRect(), s = this.side / this.dpr / 2
      return [(px - b.left - b.width / 2) / s, (py - b.top - b.height / 2) / s + 0.06]
    }
    hits(x, y) {
      const g = this.pictures[0].getContext('2d'), X = (x + 1) * 256, Y = (y + 1) * 256
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.lineWidth = 56
      const yes = g.isPointInPath(this.outline, X, Y) || g.isPointInStroke(this.outline, X, Y)
      g.restore(); return yes
    }
    draw(dt, time) {
      if (!this.d || this.lost) return
      this.body.step(Math.min(dt, 0.05))
      const mood = MOODS.indexOf(this.mood), b = this.body, W = this.canvas.width, H = this.canvas.height
      const breath = this.still ? 0 : Math.sin(time * 1.9) * 0.009
      if (this.flat) {
        const g = this.flat, mid = (V * V - 1) / 2, flatten = Math.max(-0.4, Math.min(0.2, b.z[mid] * 0.24)), s = this.side
        g.clearRect(0, 0, W, H); g.save(); g.translate(W / 2 + b.x[mid] * s / 2, H / 2 + s * 0.36 + b.y[mid] * s / 2); g.scale(1 - flatten * 0.5 - breath, 1 + flatten + breath)
        g.drawImage(this.pictures[mood], -s / 2, -s * 0.86, s, s); g.restore(); return
      }
      const gl = this.gl, sx = this.side / W, sy = this.side / H
      gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      const send = () => { gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pos); gl.bindBuffer(gl.ARRAY_BUFFER, this.litBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.lit); gl.drawElements(gl.TRIANGLES, N * N * 6, gl.UNSIGNED_SHORT, 0) }
      const { x, y, z, rx, ry } = b, n = V * V, wide = 1 + Math.max(-0.1, x[14 * V + 22] - x[14 * V + 4]) * 0.8
      this.lit.fill(0)
      for (let a = 0; a < n; a++) { this.pos[a * 2] = rx[a] * 0.8 * wide; this.pos[a * 2 + 1] = -(ry[a] * 0.17 + 0.56) }
      gl.uniform4f(this.at.fit, sx, sy, 0, 0.06 * sy); gl.bindTexture(gl.TEXTURE_2D, this.shadow); send()
      for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
        const a = j * V + i
        this.pos[a * 2] = (rx[a] + x[a]) * (1 - breath)
        this.pos[a * 2 + 1] = -(0.6 + (ry[a] - 0.6) * (1 + breath * 1.6) + y[a])
        // Light the dents: sides facing the upper left get brighter, the others darker.
        const gx = (z[i < N ? a + 1 : a] - z[i ? a - 1 : a]) * N / 4, gy = (z[j < N ? a + V : a] - z[j ? a - V : a]) * N / 4
        const s = gx * 0.11 + gy * 0.15
        this.lit[a * 2] = s * 0.8 + Math.min(0, z[a]) * 0.12
        this.lit[a * 2 + 1] = Math.max(0, s - 0.2) * 0.8
      }
      const c = parseInt(this.d.shade.slice(1), 16) // dents take the dumpling's own deeper color
      gl.uniform3f(this.at.deep, (c >> 16) / 255 * 0.9, (c >> 8 & 255) / 255 * 0.9, (c & 255) / 255 * 0.9)
      gl.bindTexture(gl.TEXTURE_2D, this.textures[mood]); send()
    }
  }

  const api = { Body, Stage, FEELS }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.Squish = api
})(typeof window === 'undefined' ? globalThis : window)

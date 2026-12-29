// Squishy sounds, made here (no files). Nothing touches the device's audio until the first squish
// with sound on, so music elsewhere in Kinwall isn't interrupted before then.
;(function () {
  let ctx = null, noise = null, on = true
  function ready() {
    if (!on) return null
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext
      if (!A) return null
      try { ctx = new A() } catch (e) { return null }
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  }
  function tone(from, to, len, loud, type, wait) {
    const c = ready(); if (!c) return
    const t = c.currentTime + (wait || 0), o = c.createOscillator(), g = c.createGain()
    o.type = type || 'sine'; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len * 0.7)
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.02)
  }
  function squelch(from, to, len, loud) {
    const c = ready(); if (!c) return
    const t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
    s.buffer = noise; f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len)
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02)
  }
  const NOTES = [261.63, 329.63, 392, 440] // C E G A
  window.Sound = {
    set(yes) { on = !!yes; if (!on && ctx) ctx.suspend().catch(() => {}) },
    press(feel) { const j = 0.9 + Math.random() * 0.25; if (feel === 'jelly') { squelch(900 * j, 300, 0.16, 0.3); tone(210 * j, 90, 0.16, 0.16) } else if (feel === 'mochi') { squelch(620 * j, 240, 0.2, 0.26); tone(170 * j, 80, 0.18, 0.14) } else { squelch(420 * j, 180, 0.26, 0.24); tone(130 * j, 70, 0.2, 0.12) } },
    release(feel) { const j = 0.9 + Math.random() * 0.25; if (feel === 'jelly') { tone(180 * j, 420 * j, 0.13, 0.15); tone(300 * j, 520 * j, 0.1, 0.06, 'sine', 0.09) } else if (feel === 'mochi') tone(150 * j, 360 * j, 0.14, 0.13); else squelch(240, 520 * j, 0.42, 0.12) },
    note(i) { tone(NOTES[i] * 0.92, NOTES[i], 0.42, 0.26, 'triangle'); tone(NOTES[i] * 2, NOTES[i] * 2, 0.22, 0.05) },
    wish() { [523, 659, 784].forEach((f, i) => tone(f, f, 0.24, 0.13, 'triangle', i * 0.08)) },
    slip() { tone(220, 170, 0.35, 0.1) },
    steam() { squelch(1500, 3200, 0.9, 0.16) },
    ta() { [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.34, 0.14, 'triangle', i * 0.1)) },
  }
})()

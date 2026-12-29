// The rules, with no page: points, prices, the mystery steamer, wishes and Squish Song.
;(function (root) {
  const Traits = root.Traits || require('./traits.js')
  const FULL_SONG = 24
  /** What the next dumpling costs when `have` are already collected. The first one is free. */
  const price = have => (have ? Math.min(60, 15 + 5 * have) : 0)
  const PAGE = 60, MAX = 600 // Kinwall keeps 16 KB in one value, so the dumplings are saved in pages

  // A game: list holds the dumplings, oldest first: { t: its traits, written down, n: its own name, q: squishes }.
  const blank = () => ({ points: 0, now: 0, song: 0, sound: true, list: [] })
  const whole = (n, max) => (Number.isFinite(n) && n > 0 ? Math.min(max, Math.floor(n)) : 0)
  /** Everything saved for a person (all: { game, set0, set1, ... }) as a game, with anything odd dropped. */
  function clean(all, kinds) {
    const s = blank(), g = (all && typeof all === 'object' && all.game) || {}
    s.points = whole(g.points, 1e6); s.song = whole(g.song, FULL_SONG); s.sound = g.sound !== false
    for (let p = 0; p < MAX / PAGE; p++) for (const d of all && Array.isArray(all['set' + p]) ? all['set' + p].slice(0, PAGE) : []) {
      if (!d || !Traits.read(d.t, kinds)) continue
      const one = { t: d.t }
      if (typeof d.n === 'string' && d.n.trim()) one.n = d.n.trim().slice(0, 24)
      if (whole(d.q, 1e7)) one.q = whole(d.q, 1e7)
      s.list.push(one)
    }
    s.now = Math.min(whole(g.now, MAX), Math.max(0, s.list.length - 1))
    return s
  }
  /** What to save: the game, and the page dumpling number i is on. */
  const saveGame = s => ({ points: s.points, now: s.now, song: s.song, sound: s.sound })
  const pageOf = i => Math.floor(i / PAGE)
  const savePage = (s, p) => s.list.slice(p * PAGE, (p + 1) * PAGE)
  const canOpen = s => s.list.length < MAX && s.points >= price(s.list.length)
  /** Opens a steamer: pays, and adds a one-of-a-kind dumpling. It, or null (too few points, or no room). */
  function open(s, kinds, rand) {
    if (!canOpen(s)) return null
    const one = { t: Traits.roll(s.list.map(d => d.t), kinds, rand) }
    s.points -= price(s.list.length); s.list.push(one); s.now = s.list.length - 1
    return one
  }
  /** Every trait met so far: { kind: Set, color: Set, ... }. */
  function met(s, kinds) {
    const out = Object.fromEntries(Traits.KEYS.map(k => [k, new Set()]))
    for (const d of s.list) { const t = Traits.read(d.t, kinds); for (const k of Traits.KEYS) out[k].add(t[k]) }
    return out
  }

  // ---------- Wishes: what a dumpling asks for ----------
  // `on` sees each event { type: 'press' | 'hold' | 'release', t (ms), held (ms), far (how far it was
  // pulled), x, y (where, -1 to 1), fingers } and answers how much is done, 0 to 1.
  const WISHES = {
    quick: { say: 'Squish me 5 times, quick!', points: 8, start: () => ({ times: [] }), on: (m, e) => { if (e.type === 'release') { m.times.push(e.t); while (e.t - m.times[0] > 4000) m.times.shift() } return m.times.length / 5 } },
    hold: { say: 'Hold me down for 3 seconds', points: 8, start: () => ({ best: 0 }), on: (m, e) => { m.best = e.type === 'press' ? 0 : e.held / 3000; return e.type === 'release' && m.best < 1 ? 0 : m.best } },
    stretch: { say: 'Pull me and streeeetch!', points: 8, start: () => ({}), on: (m, e) => (e.type === 'press' ? 0 : e.far / 0.5) },
    cheeks: { say: 'Squish one cheek, then the other', points: 8, start: () => ({ side: 0 }), on: (m, e) => { if (e.type !== 'press') return m.side ? 0.5 : 0; const side = e.x < -0.18 ? -1 : e.x > 0.18 ? 1 : 0; if (m.side && side === -m.side) return 1; m.side = side; return side ? 0.5 : 0 } },
    head: { say: 'Pat me on the head 3 times', points: 8, start: () => ({ n: 0 }), on: (m, e) => { if (e.type === 'press' && e.y < -0.04) m.n++; return m.n / 3 } },
    beat: { say: 'Tap, tap, hooold!', points: 10, start: () => ({ n: 0 }), on: (m, e) => {
      if (e.type === 'release') { if (m.n < 2) m.n = e.held < 400 ? m.n + 1 : 0; else m.n = e.held < 400 ? 2 : 0 } // an extra tap still leaves two
      return e.type === 'hold' && m.n === 2 && e.held >= 900 ? 1 : m.n / 3
    } },
    pinch: { say: 'Squeeze me with two fingers', points: 10, two: true, start: () => ({}), on: (m, e) => (e.type === 'hold' && e.fingers > 1 ? 1 : 0) },
  }
  function wish(id) {
    const w = WISHES[id], memo = w.start()
    return { id, say: w.say, points: w.points, done: false, on(e) { const p = Math.min(1, w.on(memo, e)); if (p >= 1) this.done = true; return p } }
  }
  /** The next wish: never the last two again, and two-finger ones only where two fingers work. */
  function nextWish(recent, twoFingers, rand) {
    const pick = Object.keys(WISHES).filter(id => !recent.slice(-2).includes(id) && (twoFingers || !WISHES[id].two))
    return wish(pick[Math.min(pick.length - 1, Math.floor((rand || Math.random)() * pick.length))])
  }

  // ---------- Squish Song: hear it, squish it back, one note longer each time ----------
  function song(rand) {
    const r = rand || Math.random
    return {
      notes: [], at: 0, slips: 0, over: false,
      grow() { let n; do n = Math.min(3, Math.floor(r() * 4)); while (this.notes.length > 1 && this.notes.slice(-2).every(x => x === n)); this.notes.push(n); this.at = 0; return this.notes },
      /** 'more', 'round' (all right: this.notes.length points), 'again' (first slip: hear it once more), or 'over'. */
      play(n) {
        if (n !== this.notes[this.at]) { this.at = 0; if (this.slips++) { this.over = true; return 'over' } return 'again' }
        if (++this.at < this.notes.length) return 'more'
        if (this.notes.length >= FULL_SONG) this.over = true
        return 'round'
      },
      /** Milliseconds from one note to the next: quicker as it grows. */
      pace() { return Math.max(360, 700 - this.notes.length * 28) },
    }
  }

  const api = { price, PAGE, MAX, blank, clean, saveGame, savePage, pageOf, canOpen, open, met, WISHES, wish, nextWish, song, FULL_SONG }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.Game = api
})(typeof window === 'undefined' ? globalThis : window)

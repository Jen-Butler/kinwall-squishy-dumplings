const test = require('node:test')
const assert = require('node:assert')
const T = require('../traits.js')
const G = require('../game.js')
const { LIST, BASKETS } = require('../dumplings.js')
const { Body, FEELS } = require('../squish.js')
const ids = LIST.map(d => d.id)

test('thirty different dumplings, six in each set', () => {
  assert.equal(new Set(ids).size, 30)
  assert.equal(new Set(LIST.map(d => d.name)).size, 30)
  BASKETS.forEach(b => assert.equal(LIST.filter(d => d.basket === b.id).length, 6))
  LIST.forEach(d => { assert.ok(FEELS[d.feel], d.id); assert.ok(d.name.length <= 16) })
})
test('every steamer makes a new one, and costs what it says', () => {
  const s = G.blank()
  for (let i = 0; i < G.MAX; i++) {
    const cost = G.price(i)
    if (cost) { s.points = cost - 1; assert.equal(G.open(s, ids), null) }
    s.points = cost + 3
    assert.ok(G.open(s, ids)); assert.equal(s.points, 3); assert.equal(s.now, i)
  }
  assert.equal(new Set(s.list.map(d => d.t)).size, G.MAX)
  s.points = 9999; assert.equal(G.open(s, ids), null); assert.equal(s.points, 9999)
  assert.ok(T.read(G.open(G.blank(), ids, () => 0.999999).t, ids))
})
test('special ones come up now and then, never more than four everyday ones in a row', () => {
  const n = [0, 0, 0, 0], kinds30 = []
  for (let run = 0; run < 60; run++) {
    const have = []; let plain = 0, all = 0
    for (let i = 0; i < 100; i++) { have.push(T.roll(have, ids)); const r = T.rarity(T.read(have[i], ids)); n[r]++; plain = r ? 0 : plain + 1; assert.ok(plain <= 4); if (!all && new Set(have.map(t => t.split('.')[0])).size === 30) all = i + 1 }
    kinds30.push(all || 100)
  }
  console.log('rarity %:', n.map(x => (x / 60).toFixed(1)).join(' '), '| steamers to meet all 30 kinds:', kinds30.sort((a, b) => a - b)[30])
  assert.ok(n[0] > n[1] && n[1] > n[2] && n[2] > n[3] && n[3] > 0)
})
test('saved, loaded: all the same, in pages Kinwall takes, with odd data dropped', () => {
  for (const bad of [null, 3, 'x', [], { game: 7, set0: 'a' }, { game: { points: NaN, now: 9 }, set0: [null, { t: 'fox' }, { t: 'fox.own.round.none.none.nope' }, { t: 4 }] }]) assert.deepEqual(G.clean(bad, ids), G.blank())
  const s = G.blank(); s.song = 6; s.sound = false
  for (let i = 0; i < 130; i++) { s.points = 60; const d = G.open(s, ids); d.n = '🥟'.repeat(12); d.q = 1e7 }
  s.points = 41; s.now = 70
  const all = { game: G.saveGame(s) }; for (let p = 0; p <= G.pageOf(129); p++) { all['set' + p] = G.savePage(s, p); assert.ok(Buffer.byteLength(JSON.stringify(all['set' + p])) < 16 * 1024) }
  assert.deepEqual(G.clean(JSON.parse(JSON.stringify(all)), ids), s)
})
const ev = (type, t, o) => ({ type, t, held: 0, far: 0, x: 0, y: 0.1, fingers: 1, ...o })
const play = (id, events) => { const w = G.wish(id); events.forEach(e => w.on(e)); return w.done }
test('each wish is granted by doing it, and not by something else', () => {
  const taps = gap => [0, 1, 2, 3, 4].flatMap(i => [ev('press', i * gap), ev('release', i * gap + 100, { held: 100 })])
  assert.ok(play('quick', taps(400))); assert.ok(!play('quick', taps(1500)))
  assert.ok(play('hold', [ev('press', 0), ev('hold', 3000, { held: 3000 })])); assert.ok(!play('hold', [ev('press', 0), ev('hold', 2000, { held: 2000 }), ev('release', 2000, { held: 2000 }), ev('press', 2100), ev('hold', 3500, { held: 1400 })]))
  assert.ok(play('stretch', [ev('hold', 1, { far: 0.6 })])); assert.ok(!play('stretch', taps(400)))
  assert.ok(play('cheeks', [ev('press', 0, { x: -0.3 }), ev('press', 500, { x: 0.3 })])); assert.ok(!play('cheeks', [ev('press', 0, { x: -0.3 }), ev('press', 500, { x: -0.3 })]))
  const head = [0, 1, 2].map(i => ev('press', i * 500, { y: -0.3 })); assert.ok(play('head', head)); assert.ok(!play('head', taps(500)))
  const tap = [ev('press', 0), ev('release', 100, { held: 100 })]
  assert.ok(play('beat', [...tap, ...tap, ev('press', 0), ev('hold', 900, { held: 900 })])); assert.ok(!play('beat', [...tap, ev('press', 0), ev('hold', 900, { held: 900 })]))
  assert.ok(play('beat', [...tap, ...tap, ...tap, ev('press', 0), ev('hold', 900, { held: 900 })]), 'an extra tap is forgiven')
  assert.ok(play('pinch', [ev('hold', 0, { fingers: 2 })])); assert.ok(!play('pinch', taps(400)))
})
test('two-finger wishes only where two fingers work, and no wish straight away again', () => {
  let recent = []
  for (let i = 0; i < 400; i++) { const w = G.nextWish(recent, false); assert.notEqual(w.id, 'pinch'); assert.ok(!recent.slice(-2).includes(w.id)); recent.push(w.id) }
  assert.ok(Array.from({ length: 200 }, () => G.nextWish([], true).id).includes('pinch'))
})
test('Squish Song grows by one, forgives one slip, then ends', () => {
  const t = G.song(); t.grow(); t.grow()
  assert.equal(t.play(t.notes[0]), 'more'); assert.equal(t.play(t.notes[1]), 'round')
  t.grow(); assert.equal(t.notes.length, 3)
  assert.equal(t.play((t.notes[0] + 1) % 4), 'again'); assert.equal(t.at, 0)
  assert.equal(t.notes.map(n => t.play(n)).pop(), 'round')
  t.grow(); assert.equal(t.play((t.notes[0] + 1) % 4), 'over')
  const long = G.song(); while (!long.over) { long.grow(); long.notes.slice().forEach(n => long.play(n)) }
  assert.equal(long.notes.length, G.FULL_SONG)
  for (let i = 3; i < long.notes.length; i++) assert.ok(!(long.notes[i] === long.notes[i - 1] && long.notes[i] === long.notes[i - 2]), 'never three the same')
})
test('dumplings always spring back, even when mashed or pulled far, on slow screens too', () => {
  for (const feel of Object.keys(FEELS)) for (const dt of [1 / 60, 0.05]) for (const still of [false, true]) {
    const b = new Body(feel); b.still = still
    for (let i = 0; i < 120; i++) { if (i % 8 === 0) { b.press('a', -0.4, 0.2); b.press('b', 0.4, 0) } b.move('a', 3, -3); b.move('b', -3, 2); if (i % 8 === 5) { b.release('a'); b.release('b') } b.step(dt); assert.ok(b.size() < 2.5, `${feel} ${b.size()}`) }
    b.release('a'); b.release('b'); for (let t = 0; t < 6; t += dt) b.step(dt)
    assert.ok(b.size() < 0.01, `${feel} at rest: ${b.size()}`)
  }
  const b = new Body('jelly'), t0 = performance.now(); b.press('a', 0, 0); for (let i = 0; i < 600; i++) b.step(1 / 60)
  console.log('one frame of squishing:', ((performance.now() - t0) / 600).toFixed(3), 'ms')
})

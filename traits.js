// What makes each dumpling one of a kind: one trait is drawn from each set below, by weight.
// To add to a set, add a line (and, for a hat, eyes or effect, its drawing). Never change or remove
// an id: saved dumplings are written down as their trait ids.
// [id, name, weight, tier]: tier 0 everyday, 1 rare, 2 super rare, 3 legendary.
;(function (root) {
  const set = rows => rows.map(([id, name, weight, tier, more]) => ({ id, name, weight, tier, ...more }))
  const tint = (base, shade, light, more) => ({ base, shade, light, ...more })
  const COLORS = set([
    ['own', 'Classic', 30, 0],
    ['rose', 'Rose', 9, 0, tint('#FF9DB5', '#CF5678', '#FFDCE5')],
    ['mint', 'Mint', 9, 0, tint('#93DDBD', '#469A78', '#DDF8EC')],
    ['sky', 'Sky', 9, 0, tint('#8EC9F5', '#4183BD', '#DDF1FF')],
    ['lilac', 'Lilac', 9, 0, tint('#C5A8F0', '#7E5CB8', '#EDE2FF')],
    ['lemon', 'Lemon', 9, 0, tint('#FFE371', '#D0A026', '#FFF8CF')],
    ['coral', 'Coral', 9, 0, tint('#FF9274', '#C94F36', '#FFD3C4')],
    ['lagoon', 'Lagoon', 6, 1, tint('#2FBFC4', '#11707F', '#A4F0EC')],
    ['midnight', 'Midnight', 4, 1, tint('#3D4584', '#171B47', '#8089D4', { dark: true })],
    ['pearl', 'Pearl', 2, 2, tint('#F4EDF6', '#B9A7CC', '#FFFFFF', { sheen: ['#FFC4DD', '#C9E4FF', '#D5FFE9', '#FFF1C2'] })],
    ['gold', 'Gold', 1.2, 2, tint('#F5BE3B', '#A8660F', '#FFF2B0', { sheen: ['#FFF3B5', '#F2A81D', '#FFEB94', '#D98A12'] })],
    ['rainbow', 'Rainbow', 0.7, 3, tint('#FFC7A8', '#B565B8', '#FFFFFF', { sheen: ['#FF7F92', '#FFC361', '#8FE08A', '#6FC3F7', '#B893F5'], strong: true })],
  ])
  const EYES = set([
    ['round', 'Round eyes', 34, 0], ['big', 'Big sparkly eyes', 18, 0], ['sleepy', 'Sleepy eyes', 14, 0], ['dots', 'Tiny eyes', 14, 0], ['lashes', 'Long lashes', 11, 0],
    ['hearts', 'Heart eyes', 5, 1], ['stars', 'Starry eyes', 2, 2], ['swirl', 'Swirly eyes', 1, 2],
  ])
  const HATS = set([
    ['none', 'No hat', 34, 0], ['bow', 'Bow', 11, 0], ['flower', 'Flower', 11, 0], ['sprout', 'Sprout', 10, 0], ['party', 'Party hat', 9, 0], ['beanie', 'Woolly hat', 9, 0], ['glasses', 'Round glasses', 7, 0],
    ['mushroom', 'Mushroom cap', 5, 1], ['headphones', 'Headphones', 4, 1], ['chef', "Chef's hat", 4, 1], ['crown', 'Crown', 1.2, 2], ['halo', 'Halo', 1.2, 2], ['wizard', 'Wizard hat', 0.7, 3],
  ])
  const EFFECTS = set([
    ['none', 'No effect', 34, 0], ['bubbles', 'Bubbles', 10, 0], ['petals', 'Petals', 10, 0], ['hearts', 'Floating hearts', 10, 0], ['confetti', 'Confetti', 9, 0], ['snow', 'Snowfall', 9, 0],
    ['fireflies', 'Fireflies', 6, 1], ['notes', 'Music notes', 5, 1], ['butterflies', 'Butterflies', 2, 2], ['orbit', 'Circling stars', 1.2, 2], ['aurora', 'Rainbow glow', 0.7, 3],
  ])
  const FEELS = set([['foam', 'Slow-rising', 1, 0], ['mochi', 'Stretchy', 1, 0], ['jelly', 'Wobbly', 1, 0]])
  const SETS = { color: COLORS, eyes: EYES, hat: HATS, fx: EFFECTS, feel: FEELS }
  const RARITY = ['Everyday', 'Rare', 'Super rare', 'Legendary']

  const find = (list, id) => list.find(t => t.id === id)
  function pick(list, rand, weight) {
    const w = weight || (t => t.weight)
    let r = rand() * list.reduce((n, t) => n + w(t), 0)
    for (const t of list) if ((r -= w(t)) < 0) return t
    return list[list.length - 1]
  }
  /** 0 to 3: its rarest trait decides, and two of the same kind of rare count as one step up. */
  function rarity(traits) {
    const tiers = ['color', 'eyes', 'hat', 'fx'].map(k => find(SETS[k], traits[k]).tier).sort((a, b) => b - a)
    return Math.min(3, tiers[0] + (tiers[0] && tiers[0] === tiers[1] ? 1 : 0))
  }
  // Written down as "fox.mint.sleepy.bow.hearts.jelly".
  const KEYS = ['kind', 'color', 'eyes', 'hat', 'fx', 'feel']
  const write = t => KEYS.map(k => t[k]).join('.')
  /** The traits in a written-down dumpling, or null if any of them isn't known. */
  function read(text, kinds) {
    if (typeof text !== 'string') return null
    const p = text.split('.')
    if (p.length !== KEYS.length || !kinds.includes(p[0]) || KEYS.slice(1).some((k, i) => !find(SETS[k], p[i + 1]))) return null
    return Object.fromEntries(KEYS.map((k, i) => [k, p[i]]))
  }
  /** A new dumpling, never one in `have` (written-down ones). Kinds not found yet come up more. After
   * four everyday ones in a row the next is rare or better, so nobody waits too long for a special one. */
  function roll(have, kinds, rand) {
    const r = rand || Math.random, all = have.map(t => read(t, kinds)).filter(Boolean), seen = new Set(have), met = new Set(all.map(t => t.kind))
    const due = all.length >= 4 && all.slice(-4).every(t => !rarity(t))
    let t
    for (let i = 0; i < 500; i++) {
      t = { kind: pick(kinds.map(id => ({ id })), r, k => (met.has(k.id) ? 1 : 3)).id }
      for (const k of KEYS.slice(1)) t[k] = pick(SETS[k], r).id
      if (!seen.has(write(t)) && (!due || rarity(t))) break
    }
    return write(t)
  }

  const api = { SETS, RARITY, KEYS, rarity, write, read, roll, find }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.Traits = api
})(typeof window === 'undefined' ? globalThis : window)

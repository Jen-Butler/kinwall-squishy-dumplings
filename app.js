// The screens, and saving to Kinwall.
;(function () {
  'use strict'
  const $ = id => document.getElementById(id)
  const { LIST, byId, BASKETS, paint, shadow } = Dumplings, { SETS, RARITY } = Traits
  const kinds = LIST.map(d => d.id), SONG_AT = 4 // dumplings needed for Squish Song
  let s = Game.blank(), saving = false, screen = '', still = false
  const stage = new Squish.Stage($('view'))
  const fx = new Effect($('fx'))
  const traitsOf = i => Traits.read(s.list[i].t, kinds)
  const built = i => Dumplings.build(traitsOf(i))
  const plainName = t => (t.color === 'own' ? '' : Traits.find(SETS.color, t.color).name + ' ') + byId[t.kind].name
  const nameOf = i => s.list[i].n || plainName(traitsOf(i))

  // ---------- Saving ----------
  let timer = 0
  const pages = new Set() // pages of dumplings that changed
  /** Soon, not at each squish: Kinwall takes 30 saves in 10 seconds. changed: the dumpling's number, if one did. */
  function save(now, changed) {
    if (!saving) return
    if (changed !== undefined) pages.add(Game.pageOf(changed))
    clearTimeout(timer); timer = setTimeout(write, now ? 0 : 1200)
  }
  function write() {
    timer = 0
    // Dumplings first: if the second save is lost, a new dumpling is kept and only its price isn't.
    const list = [...pages]; pages.clear()
    Promise.all(list.map(p => Kinwall.save('set' + p, Game.savePage(s, p)).catch(e => { pages.add(p); throw e })))
      .then(() => Kinwall.save('game', Game.saveGame(s))).catch(() => { if (!timer) timer = setTimeout(write, 6000) }) // offline: try again
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && timer) { clearTimeout(timer); write() } })

  let noteTimer = 0
  function note(text) { $('note').textContent = text; $('note').hidden = false; clearTimeout(noteTimer); noteTimer = setTimeout(() => { $('note').hidden = true }, 5000) }

  // ---------- Points ----------
  const POINT = '<svg aria-hidden="true"><use href="#i-point"/></svg>'
  function showPoints(up) {
    document.querySelectorAll('[data-points]').forEach(el => {
      el.innerHTML = POINT + '<span></span>'; el.lastChild.textContent = s.points
      el.setAttribute('aria-label', s.points + ' points'); el.setAttribute('role', 'img')
      if (up) { el.classList.remove('up'); void el.offsetWidth; el.classList.add('up') }
    })
    const n = s.list.length, cost = Game.price(n), all = n >= Game.MAX, ready = Game.canOpen(s), more = cost - s.points
    $('subShelf').textContent = `${n} so far`
    $('subSteam').textContent = all ? 'Your shelves are full!' : ready ? `Ready! Costs ${cost}` : `${more} more ${more === 1 ? 'point' : 'points'} to go`
    $('goSteam').classList.toggle('ready', ready); $('goSteam').setAttribute('aria-disabled', String(!ready))
    $('saveBar').hidden = all; $('saveBar').firstChild.style.width = Math.min(100, cost ? s.points / cost * 100 : 100) + '%'
    $('subSong').textContent = n < SONG_AT ? `Opens with ${SONG_AT} dumplings` : s.song ? `Your best: ${s.song} notes` : 'Squish back the tune'
    $('goSong').setAttribute('aria-disabled', String(n < SONG_AT))
  }
  function earn(n, x, y) {
    s.points += n; showPoints(true); save()
    const f = document.createElement('span')
    f.className = n > 1 ? 'fly big' : 'fly'; f.textContent = '+' + n; f.style.left = x + 'px'; f.style.top = y + 'px'
    $('flies').append(f); setTimeout(() => f.remove(), 950)
    while ($('flies').children.length > 8) $('flies').firstChild.remove()
  }

  // ---------- Screens ----------
  function show(name) {
    const first = !screen
    if (screen === 'song' && name !== 'song') stopSong()
    screen = name; fingers.clear()
    for (const id of ['play', 'shelf', 'steam', 'song']) $(id).hidden = id !== name
    showPoints()
    if (name === 'play') { pickUp(s.now); run() }
    if (name === 'shelf') paintShelf()
    if (name === 'steam') setSteamer()
    if (name === 'song') setSong()
    const h = document.querySelector(`#${name} h2`); if (h && !first) h.focus({ preventScroll: true })
  }
  document.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => show('play')))

  // ---------- Squishing ----------
  let lastMood = 0, blinkAt = 0, happyUntil = 0
  let wish = null, recent = [], wishSince = 0, calmSquishes = 0, nextAt = 0
  let twoFingers = navigator.maxTouchPoints > 1
  const fingers = new Map() // pointer id -> { t, x, y }
  function pickUp(i) {
    if (!s.list[i]) return
    const d = built(i)
    s.now = i; stage.still = still; stage.show(d); stage.mood = 'idle'
    document.documentElement.style.setProperty('--tint', d.base)
    showName(); picture($('artShelf'), i)
    $('mat').classList.toggle('aurora', d.fx === 'aurora'); fx.still = still; fx.resize(); fx.set(d.fx); fx.draw(0)
    setWish(null); nextAt = performance.now() + 5000
  }
  function showName() {
    const n = nameOf(s.now), tier = Traits.rarity(traitsOf(s.now))
    $('dName').textContent = n; $('dKind').textContent = `#${s.now + 1} · ${RARITY[tier]}`; $('dKind').className = 'tier' + tier
    $('rename').setAttribute('aria-label', n + '. Change the name')
  }
  /** A small still picture of dumpling number i, with a hint of its effect. */
  function picture(canvas, i, mood) { const g = canvas.getContext('2d'), d = built(i); paint(g, d, canvas.width, mood || 'idle'); Effect.hint(g, d.fx, canvas.width) }
  function setWish(w) {
    wish = w; wishSince = performance.now(); calmSquishes = 0
    $('wish').hidden = !w; $('wish').classList.remove('done')
    if (w) { recent.push(w.id); $('wishText').textContent = w.say; $('wishPoints').textContent = '+' + w.points; $('wishBar').style.width = 0 }
  }
  function tell(e) {
    if (!wish || wish.done) return
    const p = wish.on(e)
    $('wishBar').style.width = p * 100 + '%'
    if (!wish.done) return
    $('wish').classList.add('done'); $('wishText').textContent = 'Yay! Thank you!'
    const now = performance.now(), b = $('stage').getBoundingClientRect()
    happyUntil = now + 1700; nextAt = now + 1700 + 2500; Sound.wish()
    earn(wish.points, b.left + b.width / 2, b.top + b.height * 0.36)
  }
  function press(id, px, py) {
    const [x, y] = stage.place(px, py), t = performance.now()
    if (!stage.hits(x, y)) return false
    fingers.set(id, { t, px, py }); stage.body.press(id, x, y)
    if (fingers.size > 1) twoFingers = true
    Sound.press(stage.d.feel); tell({ type: 'press', t, held: 0, far: 0, x, y, fingers: fingers.size })
    return true
  }
  function release(id) {
    const f = fingers.get(id)
    if (!f) return
    const t = performance.now(), last = stage.body.release(id)
    fingers.delete(id); Sound.release(stage.d.feel)
    s.list[s.now].q = (s.list[s.now].q || 0) + 1; calmSquishes++; save(false, s.now)
    const b = $('stage').getBoundingClientRect(); fx.burst(f.px - b.left, f.py - b.top)
    earn(1, f.px, f.py)
    tell({ type: 'release', t, held: t - f.t, far: last ? last.far : 0, x: last ? last.sx : 0, y: last ? last.sy : 0, fingers: fingers.size })
  }
  const box = $('stage')
  box.addEventListener('pointerdown', e => { if (e.button) return; if (press(e.pointerId, e.clientX, e.clientY)) { try { box.setPointerCapture(e.pointerId) } catch (err) { /* gone already */ } e.preventDefault() } })
  box.addEventListener('pointermove', e => { const f = fingers.get(e.pointerId); if (f) { f.px = e.clientX; f.py = e.clientY; stage.body.move(e.pointerId, ...stage.place(e.clientX, e.clientY)) } })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) box.addEventListener(type, e => release(e.pointerId))
  box.addEventListener('contextmenu', e => e.preventDefault())
  box.addEventListener('keydown', e => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault(); if (e.repeat) return
    const b = box.getBoundingClientRect(); press('key', b.left + b.width / 2, b.top + b.height / 2)
  })
  box.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') release('key') })
  box.addEventListener('blur', () => release('key'))

  let running = false, last = 0
  function run() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame) } }
  function frame(now) {
    if (screen !== 'play') { running = false; return }
    const dt = (now - last) / 1000
    requestAnimationFrame(frame)
    // Resting, it only breathes and its effect drifts: half the frames will do.
    if (!fingers.size && dt < 0.03 && stage.body.size() < 0.004) return
    last = now
    if (fingers.size) {
      stage.mood = 'squish'; lastMood = now
      for (const [id, f] of fingers) { const b = stage.body.fingers.get(id); if (b) tell({ type: 'hold', t: now, held: now - f.t, far: b.far, x: b.sx, y: b.sy, fingers: fingers.size }) }
    } else if (now < happyUntil) stage.mood = 'happy'
    else if (stage.mood === 'squish' && now - lastMood < 260) { /* a moment to unscrunch */ }
    else { if (now > blinkAt + 140) blinkAt = now + 2200 + Math.random() * 3000; stage.mood = now > blinkAt ? 'blink' : 'idle' }
    if (wish && wish.done && now > happyUntil) setWish(null)
    if (!wish && !fingers.size && (now > nextAt || calmSquishes >= 8)) setWish(Game.nextWish(recent, twoFingers))
    if (wish && !wish.done && !fingers.size && now - wishSince > 30000) setWish(Game.nextWish(recent, twoFingers)) // maybe that one was no fun
    stage.draw(dt, now / 1000); if (!still) fx.draw(Math.min(dt, 0.1))
  }
  new ResizeObserver(() => { if (screen === 'play' && stage.d) { stage.resize(); fx.resize(); fx.draw(0) } }).observe(box)

  $('goShelf').addEventListener('click', () => show('shelf'))
  $('goSteam').addEventListener('click', () => { if (Game.canOpen(s)) show('steam') })
  $('goSong').addEventListener('click', () => { if (s.list.length >= SONG_AT) show('song') })
  function showSound() { $('sound').querySelector('use').setAttribute('href', s.sound ? '#i-sound' : '#i-mute'); $('sound').setAttribute('aria-label', s.sound ? 'Sound is on' : 'Sound is off'); Sound.set(s.sound) }
  $('sound').addEventListener('click', () => { s.sound = !s.sound; showSound(); save() })

  const closeAsk = () => { $('ask').hidden = true; $('rename').focus() }
  $('rename').addEventListener('click', () => { $('nameBox').value = nameOf(s.now); $('ask').hidden = false; $('nameBox').focus(); $('nameBox').select() })
  $('askNo').addEventListener('click', closeAsk)
  $('askYes').addEventListener('click', rename)
  $('nameBox').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); rename() } })
  $('ask').addEventListener('keydown', e => { if (e.key === 'Escape') closeAsk() })
  function rename() {
    const name = $('nameBox').value.trim().slice(0, 24)
    const one = s.list[s.now]
    if (name && name !== plainName(traitsOf(s.now))) one.n = name; else delete one.n
    showName(); closeAsk(); save(false, s.now)
  }

  // ---------- My dumplings ----------
  let tab = 'new', watcher = null
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e }
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; paintShelf() }))
  function paintShelf() {
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)))
    if (watcher) watcher.disconnect()
    $('sets').scrollTop = 0
    if (tab === 'book') return paintBook()
    const order = s.list.map((_, i) => i).reverse(), tier = s.list.map((_, i) => Traits.rarity(traitsOf(i)))
    if (tab === 'rare') order.sort((a, b) => tier[b] - tier[a] || b - a)
    // There can be hundreds: each is drawn when it scrolls into view.
    watcher = new IntersectionObserver(seen => { for (const e of seen) if (e.isIntersecting) { watcher.unobserve(e.target); picture(e.target, +e.target.dataset.i) } }, { root: $('sets'), rootMargin: '200px' })
    const ul = make('ul', 'all')
    for (const i of order) {
      const li = make('li'), one = make('button', 'one t' + tier[i] + (i === s.now ? ' on' : '')), c = make('canvas'), q = s.list[i].q || 0
      c.width = c.height = 220; c.dataset.i = i; c.setAttribute('aria-hidden', 'true'); watcher.observe(c)
      if (i === s.now) one.setAttribute('aria-current', 'true')
      one.append(c, make('span', '', nameOf(i)), make('small', 'tier' + tier[i], RARITY[tier[i]]), make('small', '', q ? `${q} ${q === 1 ? 'squish' : 'squishes'}` : 'New!'))
      one.addEventListener('click', () => { s.now = i; save(); show('play') }); li.append(one); ul.append(li)
    }
    $('sets').replaceChildren(ul)
  }
  /** Every trait there is, with the ones not met yet as a mystery. */
  function paintBook() {
    const have = Game.met(s, kinds), dim = getComputedStyle(document.documentElement).getPropertyValue('--kw-border').trim() || '#EADFD6'
    const section = (title, list, got, draw) => {
      const el = make('section', 'set'), h = make('h3', '', title), ul = make('ul')
      h.append(make('span', '', `${list.filter(t => got.has(t.id)).length} of ${list.length}`))
      for (const t of list) {
        const li = make('li', 'one' + (got.has(t.id) ? '' : ' missing')), c = make('canvas'), yes = got.has(t.id); c.width = c.height = 160; c.setAttribute('aria-hidden', 'true')
        const g = c.getContext('2d')
        if (yes) draw(g, t); else if (t.shape) shadow(g, t, 160, dim); else { g.fillStyle = dim; g.beginPath(); g.arc(80, 80, 50, 0, 7); g.fill(); g.fillStyle = getComputedStyle(el).color || '#888'; g.font = '800 52px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(128,110,100,.8)'; g.fillText('?', 80, 84) }
        li.append(c, make('span', '', yes ? t.name : 'Not found yet')); if (t.tier) li.append(make('small', 'tier' + t.tier, RARITY[t.tier])); ul.append(li)
      }
      el.append(h, ul); return el
    }
    const swatch = (g, t) => paint(g, Dumplings.build({ kind: 'bao', color: t.id, eyes: 'round', hat: 'none', fx: 'none', feel: 'mochi' }), 160)
    const some = list => list.filter(t => t.id !== 'none')
    $('sets').replaceChildren(make('p', 'booknote', 'Every dumpling mixes one from each list. Which have you met?'),
      ...BASKETS.map(b => section(b.name, LIST.filter(d => d.basket === b.id), have.kind, (g, t) => paint(g, t, 160))),
      section('Colors', SETS.color, have.color, swatch), section('Eyes', SETS.eyes, have.eyes, (g, t) => Dumplings.part(g, 'eyes', t.id, 160)),
      section('Hats', some(SETS.hat), have.hat, (g, t) => Dumplings.part(g, 'hat', t.id, 160)), section('Effects', some(SETS.fx), have.fx, (g, t) => Effect.icon(g, t.id, 160)))
  }

  // ---------- The mystery steamer ----------
  let opened = false
  function setSteamer() {
    opened = false
    const cost = Game.price(s.list.length)
    $('steamer').classList.remove('open'); $('steamGo').hidden = true; $('steamer').removeAttribute('aria-disabled'); $('chips').replaceChildren()
    $('steamBack').style.visibility = s.list.length ? '' : 'hidden' // the first one: nothing to go back to
    $('steamSay').textContent = cost ? `Something is steaming… Tap the lid to open it for ${cost} points` : 'Your first dumpling is ready! Tap the lid'
  }
  $('steamer').addEventListener('click', () => {
    if (opened) return
    const had = Game.met(s, kinds)
    if (!Game.open(s, kinds)) return show('play')
    opened = true; const i = s.now, t = traitsOf(i), tier = Traits.rarity(t)
    save(true, i); showPoints(); picture($('newOne'), i, 'happy')
    $('steamer').classList.add('open'); $('steamer').setAttribute('aria-disabled', 'true'); $('steamSay').textContent = ''; $('steamBack').style.visibility = ''
    Sound.steam()
    setTimeout(() => {
      if (screen !== 'steam' || s.now !== i || !opened) return
      Sound.ta(); $('steamSay').textContent = `${['', 'Ooh, rare! ', 'Wow, super rare! ', 'LEGENDARY! '][tier]}${nameOf(i)}`
      // Its traits, with a mark on each one never met before.
      const rows = [['kind', byId[t.kind].name, 0], ...['color', 'eyes', 'hat', 'fx', 'feel'].filter(k => t[k] !== 'none').map(k => { const x = Traits.find(SETS[k], t[k]); return [k, k === 'color' && x.id === 'own' ? 'Classic color' : x.name, x.tier] })]
      $('chips').replaceChildren(...rows.map(([k, name, tr]) => { const c = make('span', 'chip tier' + tr, name); if (!had[k].has(t[k])) c.append(make('b', '', 'New')); return c }))
      $('steamGo').hidden = false; $('steamGo').focus({ preventScroll: true })
    }, still ? 200 : 1000)
  })
  $('steamGo').addEventListener('click', () => show('play'))

  // ---------- Squish Song ----------
  let tune = null, turn = false, songRun = 0, lit = []
  const wait = ms => new Promise(r => setTimeout(r, ms))
  function setSong() {
    // The one being played with, then the newest.
    const four = [s.now, ...s.list.map((_, i) => i).filter(i => i !== s.now).reverse()].slice(0, 4)
    $('pads').replaceChildren(...four.map((which, i) => {
      const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'), d = built(which)
      b.className = 'pad'; b.style.background = `color-mix(in srgb, ${d.base} 34%, var(--kw-card))`; c.width = c.height = 360; picture(c, which)
      n.textContent = 'CEGA'[i]; b.setAttribute('aria-label', `${nameOf(which)}, note ${'CEGA'[i]}`); b.append(c, n)
      b.addEventListener('pointerdown', e => { if (!e.button) { e.preventDefault(); tap(i) } })
      b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); tap(i) } })
      return b
    }))
    tune = null; turn = false; $('dots').replaceChildren(); endButton('Start')
    $('songSay').textContent = 'Watch and listen, then squish it back'
  }
  function endButton(text) { $('songGo').textContent = text || ''; $('songGo').setAttribute('aria-disabled', String(!text)) }
  function myTurn(yes) { turn = yes; $('pads').setAttribute('aria-disabled', String(!yes)) }
  function stopSong() { songRun++; myTurn(false); lit.forEach(clearTimeout); lit = [] }
  function squash(i, ms, how) { const p = $('pads').children[i]; p.classList.add('on'); if (how) p.classList.add(how); lit.push(setTimeout(() => p.classList.remove('on', 'right'), ms)) }
  function dots() { $('dots').replaceChildren(...tune.notes.map((_, i) => { const d = document.createElement('i'); if (i < tune.at) d.className = 'on'; return d })) }
  async function sing(text) {
    const mine = ++songRun
    myTurn(false); endButton(''); $('songSay').textContent = text; dots()
    await wait(900)
    for (const n of tune.notes) { if (mine !== songRun) return; Sound.note(n); squash(n, tune.pace() * 0.62); await wait(tune.pace()) }
    if (mine !== songRun) return
    $('songSay').textContent = 'Your turn!'; myTurn(true)
  }
  $('songGo').addEventListener('click', () => { if ($('songGo').getAttribute('aria-disabled') === 'true') return; tune = Game.song(); tune.grow(); tune.grow(); sing('Listen…') })
  async function tap(i) {
    if (!turn) { if (!tune) { Sound.note(i); squash(i, 180) } return } // before starting: just try them
    const right = tune.notes[tune.at], r = tune.play(i), mine = songRun, pad = $('pads').children[i].getBoundingClientRect()
    if (r === 'more' || r === 'round') { Sound.note(i); squash(i, 180) }
    if (r === 'more') return dots()
    myTurn(false)
    if (r === 'round') {
      const n = tune.notes.length
      $('dots').querySelectorAll('i').forEach(d => { d.className = 'on' })
      if (n > s.song) s.song = n
      earn(n, pad.left + pad.width / 2, pad.top + pad.height / 2)
      if (tune.over) { $('songSay').textContent = `All ${n} notes! That's the whole song!`; Sound.ta(); return endButton('Play again') }
      $('songSay').textContent = ['Yes!', 'You got it!', 'Lovely!', 'So squishy!'][n % 4]
      await wait(900); if (mine !== songRun) return
      tune.grow(); return sing(`Now ${n + 1} notes…`)
    }
    // A slip: show the right one, and take a breath (about 1.5 seconds) before the next try.
    Sound.slip(); squash(right, 900, 'right')
    if (r === 'again') { $('songSay').textContent = 'Almost! It was this one'; await wait(1500); if (mine === songRun) sing('Once more, listen…'); return }
    const got = tune.notes.length - 1
    $('songSay').textContent = got < 2 ? 'Good try! Want another go?' : got >= s.song ? `You squished ${got} notes, your best!` : `You squished ${got} notes!`
    await wait(1500); if (mine === songRun) { tune = null; endButton('Play again') }
  }

  // ---------- Start ----------
  let textScale = 1
  /** The family's text size, and bigger on a big screen, which is seen from further away. */
  function sizeText() { document.documentElement.style.fontSize = Math.round(16 * textScale * Math.min(1.5, Math.max(1, Math.min(innerWidth / 1150, innerHeight / 700)))) + 'px' }
  addEventListener('resize', sizeText); sizeText()
  function begin() { showSound(); show(s.list.length ? 'play' : 'steam') }
  if (window.parent === window) begin() // opened on its own: nothing to save to
  else Kinwall.ready().then(ctx => {
    textScale = { s: 0.9, m: 1, l: 1.15, xl: 1.3 }[ctx.textScale] || 1; sizeText()
    still = !!ctx.reducedMotion; document.documentElement.classList.toggle('calm', still)
    // Never start from nothing when loading failed: saving that would wipe their dumplings.
    return Kinwall.load().then(all => { s = Game.clean(all, kinds); saving = true }, () => { note("Your dumplings couldn't be loaded, so this visit won't be saved. Try opening it again.") })
  }).then(begin)
})()

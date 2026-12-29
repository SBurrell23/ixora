import '@fontsource/alegreya-sans/500.css'; import '@fontsource/alegreya-sans/500-italic.css'; import '@fontsource/alegreya-sans/700.css'; import '@fontsource/oxanium/600.css'; import '@fontsource/oxanium/700.css'
import './style.css'
import { loadAssets, renderIcons, shared } from './assets.js'
import { Game } from '../sim/game.js'
import { STORY, CHAPTERS } from '../sim/quests.js'
import { ZONES, NODES, MOBS, SKILLS, SKILL_IDS, NPCS, GATHER, PARTS, RECIPES, nameOf } from '../sim/data.js'
import * as D from '../sim/data.js'; import * as Q from '../sim/quests.js'
import * as W from '../sim/world.js'
import { View } from './view.js'
import { UI, iconList } from './ui.js'
import * as A from './audio.js'
const KEY = 'ixora-save', SET = 'ixora-settings', $ = (s) => document.querySelector(s), params = new URLSearchParams(location.search)
const settings = { music: 0.5, sfx: 0.7, gfx: 'high' }; try { Object.assign(settings, JSON.parse(localStorage.getItem(SET) ?? '{}')) } catch {}
const readSave = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
let game, view, ui, icons, playing = false, bossOn = false, last = 0, saveT = 0, pathT = 0, keys = new Set()
const store = () => { if (!playing || game.f.won === 'going') return; try { localStorage.setItem(KEY, JSON.stringify(game.save())); return true } catch (e) { ui.msg('Could not save: ' + e.message, 'bad') } }
function applySettings() { A.setVolume({ music: settings.music, sfx: settings.sfx }); if (view) { view.quality = { low: 0.65, mid: 0.85, high: 1 }[settings.gfx]; const s = settings.gfx !== 'low'; if (view.sun.castShadow !== s) view.sun.castShadow = s; view.resize() } }

function screen(html) { $('.title')?.remove(); if (!html) return; const d = document.createElement('div'); d.className = 'title'; d.innerHTML = html; $('#ui').append(d); return d }
function begin(save) {
  if (view) { view.renderer.dispose(); const c = $('#world'), n = c.cloneNode(); c.replaceWith(n); shared.uSeen.value = null } removeEventListener('beforeunload', store)
  game = new Game(save); game.reveal(true); view = new View($('#world'), game); ui = new UI(game, icons, { settings, set: (k, v) => { settings[k] = v; localStorage.setItem(SET, JSON.stringify(settings)); applySettings() }, menu: (k) => { if (store()) ui.msg('Game saved.', 'good'); if (k === 'quit') { ui.close(); title() } } }); applySettings(); view.snap = true; ui.yaw = view.yaw; bind($('#world')); addEventListener('beforeunload', store)
  if (params.has('test')) { window.__ixora = { game, view, ui, W, A, D, Q, store }; import('../sim/bot.js').then((m) => (__ixora.Bot = m.Bot)) }
}
function title() {
  playing = false; keys.clear(); const save = readSave(); A.song('title'); ui.close(); $('#ui').classList.add('quiet')
  const d = screen(`<h1>IXORA</h1><p>Your ship is in eight pieces. The jungle is not in a hurry.</p>${save ? '<button class="go" id="cont">Continue</button>' : ''}<button class="${save ? '' : 'go'}" id="new">New game</button><p class="dim" style="font-size:15px">Sound on is best. The game saves by itself in this browser.</p>`)
  d.addEventListener('pointerdown', (e) => { A.start(); if (e.target.id === 'cont') { begin(save); play() } if (e.target.id === 'new') { if (save && e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'Erase the old save and start?'; return } begin(null); play(true) } })
}
function play(fresh) {
  screen(null); playing = true; $('#ui').classList.remove('quiet'); A.song('z' + game.zone); ui.refresh()
  if (fresh) { ui.banner('Crashfall Glade', 'You are alive. The ship is not.', ZONES[1].color); ui.msg('MOTE: "Click the ground to walk, or use W A S D. Q and E turn the view."', 'lore'); ui.msg('MOTE: "Follow the gold arrow. It always knows the next thing to do."', 'lore'); store() }
}
function ending() {
  const f = game.f, h = Math.floor(f.wonAt / 3600), m = Math.floor((f.wonAt % 3600) / 60); A.song('end')
  const d = screen(`<p class="gold">Ixora shrinks to a green spark in the window.</p><h1 style="font-size:clamp(44px,7vw,84px)">You made it home</h1><p>${h} h ${m} min on the planet. ${Object.values(f.tasks).filter((t) => t.s === 'done').length} of 35 tasks done, ${f.deaths} falls, ${Object.keys(f.studied).length} wonders studied, total level ${SKILL_IDS.reduce((a, k) => a + game.lv(k), 0)}.</p><p>MOTE: "I left the beacon on. In case someone else comes down."</p><button class="go" id="stay">Keep exploring</button><button id="ttl">Title screen</button>`)
  d.addEventListener('pointerdown', (e) => { if (e.target.id === 'stay') { view.flying = null; view.zoomT = 9.5; view.dirty = true; play() } if (e.target.id === 'ttl') { store(); view.flying = null; title() } }); store()
}

// -- what the rules tell us, shown and heard ---------------------------------------------------------------------------------
const CHIP = { wood: ['#c89a6a', '#8a5a34'], ore: ['#c8a088', '#8a8a98'], min: ['#d0d0d8', '#70707c'], fib: ['#9ad868', '#5aa048'], crop: ['#ffb860', '#7ac858'], fish: ['#c8f4ff', '#7ac8f0'], crit: ['#f0e0b0', '#c8a870'], salv: ['#ffd870', '#8a98a8'], spec: ['#c0a0ff', '#80f0ff'] }
const tip = (k, t) => { if (!game.f.tip[k]) { game.f.tip[k] = 1; ui.msg(`MOTE: "${t}"`, 'lore') } }
function events() {
  const p = game.p, mob = (id) => game.mobById.get(id), top = (m) => W.height(m.x, m.z) + MOBS[m.type].h
  for (const e of game.events.splice(0)) switch (e.t) {
    case 'msg': ui.msg(e.text, e.kind); break
    case 'xp': ui.drop(SKILLS[e.skill].icon, e.n, SKILLS[e.skill].color); break
    case 'level': A.fx('level'); ui.banner(`${SKILLS[e.skill].name} ${e.level}`, 'Level up', SKILLS[e.skill].color); view.burst(p.x, W.height(p.x, p.z) + 1.6, p.z, SKILLS[e.skill].color, 18, 3.4); break
    case 'item': A.fx('item'); ui.heroSplat(view, 2.2, `+${e.n} ${nameOf(e.id)}`, '#ffe9b0'); break
    case 'swing': A.fx({ wood: 'chop', ore: 'mine', min: 'mine', fib: 'pick', crop: 'pick' }[e.kind] ?? e.kind); CHIP[e.kind].forEach((c) => view.burst(e.x, W.height(e.x, e.z) + (e.kind === 'wood' ? 1 : 0.5), e.z, c, 5)); break
    case 'spent': case 'grown': case 'pod': view.dirty = true; break
    case 'attack': view.hero.play('swing'); A.fx(e.gun ? 'shot' : 'swing'); if (e.gun) view.beam(e.id); break
    case 'hit': { const m = mob(e.id); if (!m) break; ui.splat(view, m.x, top(m) + 0.3, m.z, e.n, '#fff'); A.fx('hit'); const q = view.mobs.get(m.id); if (q) q.r.flash = 0.25; view.burst(m.x, top(m) * 0.6 + W.height(m.x, m.z) * 0.4, m.z, '#ff8a6a', 4); break }
    case 'bite': view.mobs.get(e.id)?.r.play('bite'); break
    case 'hurt': if (e.n) { A.fx('hurt'); view.hero.flash = 0.25; $('#hurt').style.opacity = Math.min(0.75, 0.2 + e.n / game.maxHp); setTimeout(() => ($('#hurt').style.opacity = game.p.hp < game.maxHp * 0.3 ? 0.35 : 0), 160) } ui.heroSplat(view, 1.9, e.n ? '-' + e.n : 'dodge', e.n ? '#ff6a50' : '#a8d8ff'); if (p.hp < game.maxHp * 0.6) tip('eat', 'You are hurt. Press F to eat, and keep some grilled fish on you.'); break
    case 'heal': ui.heroSplat(view, 1.9, '+' + e.n, '#9be36a'); break
    case 'death': { const m = mob(e.id), q = view.mobs.get(e.id); if (q) q.dying = 0.01; A.fx('death'); view.burst(m.x, top(m) * 0.7 + W.height(m.x, m.z) * 0.3, m.z, '#e8d8b0', 12, 3); if (MOBS[m.type].boss) { view.shake = 0.8; A.fx('built'); ui.banner(MOBS[m.type].name, 'Defeated') } break }
    case 'aggro': { const M = MOBS[mob(e.id).type]; if (M.boss) { A.fx('roar'); view.shake = 0.7; ui.banner(M.name, 'Move when the ground turns red', '#ff7a5a') } if (M.special) tip('red', 'Red ground means it is about to hurt. Step off it.'); break }
    case 'boom': A.fx('boom'); view.shake = 0.25; for (let i = 0; i < 10; i++) view.burst(e.x + (Math.random() - 0.5) * e.r * 1.5, W.height(e.x, e.z) + 0.2, e.z + (Math.random() - 0.5) * e.r * 1.5, '#ff9a5a', 2, 3); break
    case 'sound': A.fx(e.s); break
    case 'built': { view.dirty = true; A.fx('built'); const s = e.kind === 'outpost' ? W.camps[+e.id.slice(7)] : W.camps[1].slots[e.kind === 'part' ? 'cradle' : e.id]; for (const c of ['#ffe08a', '#7ae8e0', '#fff']) view.burst(s.x, W.height(s.x, s.z) + 1, s.z, c, 12, 4); if (e.kind === 'part') ui.banner(nameOf(e.id), `Installed. ${Object.keys(PARTS).filter((k) => game.f.parts[k]).length} of 8 ship systems.`, '#7ae8e0'); store(); break }
    case 'made': A.fx('made'); break
    case 'gear': view.suit(); break
    case 'talk': ui.open('talk', e.id); break
    case 'station': station(e); break
    case 'gate': view.dirty = true; A.fx('gate'); view.shake = 0.5; store(); break
    case 'zone': A.song('z' + e.z); if (playing) { ui.banner(ZONES[e.z].name, ZONES[e.z].theme, ZONES[e.z].color); if (e.first) store() } break
    case 'step': A.fx(e.chapter ? 'chapter' : 'step'); ui.msg(`Done: ${e.done.title}.`, 'good'); if (e.chapter) setTimeout(() => { ui.banner(`Chapter ${e.chapter}`, CHAPTERS[e.chapter]) }, 900); ui.refresh(); store(); if (e.done.id === 'fibre') tip('skills', 'Every step also asks for skill levels. Click a skill or a task and the arrow will take you to it.'); break
    case 'task': if (e.s === 'done') { A.fx('task'); store() } else A.fx('ui'); break
    case 'beamed': view.snap = true; view.dirty = true; view.burst(p.x, W.height(p.x, p.z) + 1, p.z, '#7ae8e0', 22, 3); store(); break
    case 'died': hold = null; view.snap = true; view.dirty = true; ui.close(); A.fx('died'); ui.banner('You blacked out', e.lost ? 'MOTE dragged you to camp. Your materials are in a marked pod where you fell.' : 'MOTE dragged you to camp.', '#ff8a70'); store(); break
    case 'won': A.song(null); A.fx('launch'); $('#ui').classList.add('quiet'); playing = false; view.launch(ending); break
  }
}
function station({ zone, st }) {
  const n = game.guide(); if (n?.do === 'craft' && RECIPES[n.id].at === st) ui.sel = n.id
  if (st === 'locker') return ui.open('locker'); if (st === 'beacon') return ui.open('map'); if (st === 'cradle' && game.f.stations.cradle) return ui.open('ship')
  if (zone > 1 && !game.f.outposts[zone]) return ui.open('build', 'outpost' + zone); if (zone === 1 && !game.f.stations[st]) return ui.open('build', st); ui.open('station', st)
}

// -- the way to where the guide points: the arrow and the minimap follow it -------------------------------------------------------------------------------------
const REACH = { study: 4.8, gate: 2.8, launch: 5.4, pod: 1.8, grave: 1.5, talk: 1.9 }
/** How close you need to get to what the guide points at. Big solid things cannot be walked into. */
const reachOf = (n) => (ui.route?.via || !n ? 1.5 : n.do === 'craft' && (n.id === 'cradle' || n.id.startsWith('sp_')) ? 5.4 : n.do === 'gather' && n.type.startsWith('fish') ? 2.2 : (REACH[n.do] ?? 1.6))
function guidePath(dt) {
  pathT -= dt; const to = ui.to, p = game.p
  if (!to) { ui.path = null; ui.steerPt = null; return }
  if (pathT <= 0 || ui.pathTo !== to.x + ',' + to.z) { pathT = 1.6; ui.pathTo = to.x + ',' + to.z; const leg = W.legs(p, to)[0] ?? to; ui.path = Math.hypot(leg.x - p.x, leg.z - p.z) < 1.5 ? [] : W.findPath(p.x, p.z, leg.x, leg.z, leg === to ? reachOf(ui.next) : 2.8) ?? null }
  // forget the part already walked
  if (ui.path?.length) { let k = 0, b = 1e9; for (let i = 0; i < Math.min(24, ui.path.length); i++) { const d = Math.hypot(ui.path[i][0] - p.x, ui.path[i][1] - p.z); if (d < b) { b = d; k = i } } if (k) ui.path.splice(0, k); if (b > 4) pathT = Math.min(pathT, 0.25) }
  let x = p.x, z = p.z, run = 0; ui.steerPt = null; for (const [a, b] of ui.path ?? []) { run += Math.hypot(a - x, b - z); x = a; z = b; if (run > 9) { ui.steerPt = { x, z }; break } }
}

// -- input ------------------------------------------------------------------------------------------------------------------------------
const NAME = { fight: (o) => ['Attack', `${MOBS[o.type].name}`, `level ${MOBS[o.type].level}`], talk: (o) => ['Talk to', NPCS[o.id].name], study: (o) => ['Study', W.LM_NAME[o.id], game.f.studied[o.id] ? 'on file' : ''], pod: () => ['Open', 'supply pod'], gate: () => ['Open', 'the way through'], grave: () => ['Recover', 'your materials'], gather: (o) => { const d = NODES[o.type]; const why = game.gatherBlock(o); return [GATHER[d.kind].verb, d.name.toLowerCase(), why ? `<i class="bad">${why.split('.')[0]}</i>` : `${SKILLS[d.skill].name} ${d.level}`] }, station: (o, id) => { const [z, k] = id.split(':'); const built = z > 1 ? game.f.outposts[z] : ['locker', 'beacon'].includes(k) || game.f.stations[k]; return built ? ['Use', { locker: 'locker', beacon: 'beacon', cradle: 'the ship' }[k] ?? nameOf(k).toLowerCase()] : ['Build', z > 1 ? 'an outpost here' : nameOf(k).toLowerCase()] } }
function walkTo(mx, my) { const [x, z] = view.ground(mx, my); game.moveTo(x, z); view.click.position.set(x, Math.max(W.WATER, W.height(x, z)) + 0.06, z); view.clickT = 0 }
// Holding the button down on open ground leads the pilot after the pointer. A quick click still just walks there.
let hold = null
const HOLD = 0.2, letGo = (e) => { if (!hold || (e && e.pointerId !== hold.id)) return; const h = hold; hold = null; if (h.t < HOLD || !playing) return; game.setSteer(0, 0); if (e?.type === 'pointerup') walkTo(h.x, h.y); else game.stop() }
addEventListener('pointermove', (e) => { if (hold?.id !== e.pointerId) return; if (e.pointerType === 'mouse' && !(e.buttons & 1)) return letGo({ type: 'lost', pointerId: e.pointerId }); hold.x = e.clientX; hold.y = e.clientY })
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo); addEventListener('blur', () => letGo())
function lead(dt) {
  if (!hold) return false; if (ui.modal) { letGo(); return false } if ((hold.t += dt) < HOLD) return false
  const p = game.p, y = W.height(p.x, p.z), [fx, fy] = view.project(p.x, y, p.z), hy = view.project(p.x, y + 1.7, p.z)[1] // pointing at the pilot means stand still
  if (Math.hypot(hold.x - fx, hold.y - Math.max(hy, Math.min(fy, hold.y))) < 24) game.stop(); else game.follow(...view.ground(hold.x, hold.y)); return true
}
function bind(c) {
  c.addEventListener('pointerdown', (e) => {
    if (!playing || e.button) return; A.start(); $('#menu')?.remove(); const h = view.pick(e.clientX, e.clientY), a = game.act
    if (h) { game.use(h.kind, h.id); view.ring.position.set(h.o.x, Math.max(W.WATER, W.height(h.o.x, h.o.z)) + 0.06, h.o.z); return }
    walkTo(e.clientX, e.clientY); hold = { x: e.clientX, y: e.clientY, id: e.pointerId, t: 0 }
  })
  c.addEventListener('wheel', (e) => { view.zoomT = Math.max(5.5, Math.min(10.2, view.zoomT * (e.deltaY > 0 ? 1.1 : 0.9))) }, { passive: true }); c.addEventListener('contextmenu', (e) => e.preventDefault())
}
addEventListener('keydown', (e) => {
  if (!playing || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (e.target.tagName === 'INPUT' && k !== 'escape') return; if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys.add(k); if (ui.modal) ui.close(); return } if (e.repeat) return
  const F = { q: () => (view.yawT -= Math.PI / 2), e: () => (view.yawT += Math.PI / 2), f: () => game.eat(), r: () => game.recall(), t: () => ui.open('tech'), m: () => ui.open('map'), escape: () => (ui.modal ? ui.close() : ui.open('set')), i: () => (ui.tab = 'pack'), g: () => (ui.tab = 'gear'), k: () => (ui.tab = 'skills'), l: () => (ui.tab = 'quests') }; if (F[k]) { e.preventDefault(); A.start(); F[k](); ui.refresh() }
})
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear()); document.addEventListener('visibilitychange', () => { if (document.hidden) store() })
function steer(dt) { const on = (a, b) => keys.has(a) || keys.has(b), u = (on('w', 'arrowup') ? 1 : 0) - (on('s', 'arrowdown') ? 1 : 0), r = (on('d', 'arrowright') ? 1 : 0) - (on('a', 'arrowleft') ? 1 : 0); if (u || r) { const s = Math.sin(view.yaw), c = Math.cos(view.yaw); hold = null; game.setSteer(-s * u + c * r, -c * u - s * r) } else if (lead(dt)) return; else if (game.steer) game.setSteer(0, 0) }
function hover() {
  const el = $('#hover'), over = playing && !ui.modal && document.elementFromPoint(ui.mx ?? 0, ui.my ?? 0)?.id === 'world', h = over ? view.pick(ui.mx, ui.my) : null, a = game.act, t = h?.o ?? (a?.o && a.kind !== 'talk' ? a.o : null); $('#world').style.cursor = h ? 'var(--hand)' : ''
  if (h) { const [v, n, x] = NAME[h.kind](h.o, h.id); ui.paint(el, `${v} ${n}${x ? ` <span>${x}</span>` : ''}`); el.style.transform = `translate(${Math.min(ui.mx + 16, innerWidth - el.offsetWidth - 6)}px,${ui.my + 14}px)` } else ui.paint(el, '')
  view.ring.visible = !!t && playing; if (t) { view.ring.position.set(t.x, Math.max(W.WATER, W.height(t.x, t.z)) + 0.06, t.z); view.ring.scale.setScalar(a?.kind === 'fight' || h?.kind === 'fight' ? (MOBS[t.type]?.r ?? 0.5) * 2 : 1.4) }
}
let hv = 0
function tick(now) {
  requestAnimationFrame(tick); let dt = Math.min(0.1, (now - last) / 1000 || 0); last = now
  if (playing) { steer(dt); let t = dt; while (t > 0) { const s = Math.min(0.04, t); game.step(s); t -= s } window.__ixoraStep?.(dt); if (game.seenDirty) ui.fogMap(); events(); if ((saveT += dt) > 20) { saveT = 0; store() } const b = game.mobs.some((m) => m.aggro && !m.dead && MOBS[m.type].boss); if (b !== bossOn) { bossOn = b; A.song(b ? 'boss' : 'z' + game.zone) } ui.frameTick(dt, view); guidePath(dt); if (++hv % 3 === 0) hover() }
  else if ($('.title') && !view.flying) { view.yawT += dt * 0.035 }
  view.frame(dt)
}
const load = screen; { const d = load('<h1>IXORA</h1><p id="lt">Unpacking the jungle</p><div class="bar"><i style="width:0"></i></div>'); await loadAssets((k) => (d.querySelector('i').style.width = k * 100 + '%')); d.querySelector('#lt').textContent = 'Growing the world'; await new Promise((r) => setTimeout(r, 30)) }
icons = renderIcons(iconList(), 88); begin(readSave()); title(); requestAnimationFrame(tick)

// The rules. No graphics or browser code: commands go in, state and events come out, so a bot can play it too.
import * as W from './world.js'
import { ITEMS, NODES, GATHER, MOBS, RECIPES, STATIONS, SKILLS, SKILL_IDS, SOURCES, XPZ, BASE, BUFFS, SLOTS, STACK, SLOTS_BASE, SLOTS_PACK, PARTS, ZONES, NPCS, levelOf, xpFor, nameOf, priceOf, sellOf, SHOP, needsOf } from './data.js'
import { STORY, TASKS, LOGS } from './quests.js'
import { mulberry32 } from './rng.js'
export const SEEN = 256, CYCLE = 1.8, SWING = 1.7, WINDUP = 0.3, MAKE = 1.5, MAKE_BIG = 2.4, EAT = 1.1, RECALL = 240, DAY = 840
/** Where a moment falls in the day: at (0..1), night (0 light .. 1 dark), dark, and the seconds until that flips. */
export const clock = (time) => { const at = (time / DAY) % 1, night = clamp((Math.cos((at - 0.78) * Math.PI * 2) - 0.35) * 2.2, 0, 1), dark = at >= NIGHTFALL && at < DAWN; return { at, night, dark, left: (((dark ? DAWN : NIGHTFALL) - at + 1) % 1) * DAY } }
export const NIGHTFALL = 0.625, DAWN = 0.935
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const TASK = Object.fromEntries(TASKS.map((t) => [t.id, t]))

export class Game {
  constructor(save = null) {
    W.buildWorld(); this.rnd = mulberry32(save?.seed ?? (Date.now() & 0xffffff)); this.events = []; this.time = 0; this.marks = []
    this.p = { x: W.START.x, z: W.START.z, dir: 0.8, hp: 22, feed: 80, beads: 0, xp: Object.fromEntries(SKILL_IDS.map((s) => [s, 0])), pack: [], locker: {}, gear: {}, buffs: {}, moving: false }
    this.f = { stations: {}, outposts: { 1: true }, gates: {}, parts: {}, pods: {}, studied: {}, met: {}, made: {}, kills: {}, tasks: {}, step: 0, count: 0, camp: 1, zones: { 1: true }, recall: 0, deaths: 0, won: false, tip: {} }
    this.track = { kind: 'story' }; this.seen = new Uint8Array(SEEN * SEEN)
    if (save) this.load(save)
    for (let n = 1; n < 7; n++) W.setGate(n, !!this.f.gates[n])
    this.nodes = W.nodes.map((n) => ({ ...n, left: this.hits(n), back: 0 })); this.nodeById = new Map(this.nodes.map((n) => [n.id, n])); this.byType = {}
    for (const n of this.nodes) (this.byType[n.type] ??= []).push(n)
    this.mobs = W.mobSpawns.map((m) => ({ ...m, hx: m.x, hz: m.z, dir: this.rnd() * 6, hp: MOBS[m.type].hp, max: MOBS[m.type].hp, wait: this.rnd() * 4, tx: m.x, tz: m.z, hit: 0, sp: 5, aggro: false, dead: 0, stuck: 0, moving: false })); this.mobById = new Map(this.mobs.map((m) => [m.id, m]))
    this.act = null; this.path = []; this.steer = null; this.idle = 0; this.lastHurt = -99; this.eatT = 0; this.reveal(true)
  }
  hits(n) { const h = GATHER[NODES[n.type].kind].hits; return h + ((this.rnd() * 3) | 0) - 1 }
  emit(t, d = {}) { this.events.push({ t, ...d }) }
  say(text, kind = '') { this.emit('msg', { text, kind }) }

  // -- skills and items ----------------------------------------------------------------------------------------------
  lv(s) { return levelOf(this.p.xp[s]) }
  get maxHp() { return Math.round(20 + this.lv('vitality') * 2.3) }
  buff(k) { return this.p.buffs[k] > 0 }
  gain(s, n) {
    if (this.buff('focus') || this.buff('nexus')) n *= 1.2
    const a = this.lv(s); this.p.xp[s] += n; const b = this.lv(s); this.emit('xp', { skill: s, n: Math.round(n) })
    if (b > a) { if (s === 'vitality') this.p.hp += (b - a) * 2.3; this.emit('level', { skill: s, level: b }); this.say(`${SKILLS[s].name} is now level ${b}.`, 'good') }
  }
  get slots() { return SLOTS_BASE + (this.f.made.pack ? SLOTS_PACK : 0) }
  inPack(id) { let n = 0; for (const s of this.p.pack) if (s.id === id) n += s.n; return n }
  count(id) { if (ITEMS[id]?.kind === 'gear') return this.owns(id) ? 1 : this.inPack(id) + (this.p.locker[id] ?? 0); return this.inPack(id) + (this.p.locker[id] ?? 0) }
  owns(id) { const g = ITEMS[id], e = this.p.gear[g.slot]; return e === id || (e && g.slot !== 'weapon' && ITEMS[e].tier >= g.tier) }
  /** Adds what fits, returns how many did not. */
  add(id, n = 1, quiet = false) {
    let left = n
    for (const s of this.p.pack) if (s.id === id && s.n < STACK && left) { const k = Math.min(left, STACK - s.n); s.n += k; left -= k }
    while (left && this.p.pack.length < this.slots) { const k = Math.min(left, STACK); this.p.pack.push({ id, n: k }); left -= k }
    if (!quiet && n > left) this.emit('item', { id, n: n - left }); return left
  }
  give(id, n = 1) { const l = this.add(id, n); if (l) { this.p.locker[id] = (this.p.locker[id] ?? 0) + l; this.say(`Pack full: ${l} ${nameOf(id)} sent to your locker.`) } }
  /** The pack as you see it: one entry per slot, a stack or null. Stacks remember their slot; new ones take the first gap. */
  layout() {
    const out = Array(this.slots).fill(null), loose = []; for (const s of this.p.pack) if (s.at >= 0 && s.at < out.length && !out[s.at]) out[s.at] = s; else loose.push(s)
    for (const s of loose) { s.at = out.indexOf(null); if (s.at >= 0) out[s.at] = s } return out
  }
  /** Put a stack in another slot. It swaps with what is there, or tops it up if it is the same thing. */
  rearrange(from, to) {
    const l = this.layout(), a = l[from], b = l[to]; if (!a || from === to || !(to >= 0 && to < l.length)) return false
    if (b?.id === a.id && b.n < STACK && a.n < STACK) { const k = Math.min(a.n, STACK - b.n); b.n += k; a.n -= k; if (!a.n) this.p.pack.splice(this.p.pack.indexOf(a), 1); return true }
    a.at = to; if (b) b.at = from; return true
  }
  takePack(id, n) { for (let i = this.p.pack.length - 1; i >= 0 && n; i--) { const s = this.p.pack[i]; if (s.id !== id) continue; const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) this.p.pack.splice(i, 1) } return n }
  spend(id, n) { n = this.takePack(id, n); if (n) { this.p.locker[id] -= n; if (this.p.locker[id] <= 0) delete this.p.locker[id] } }
  /** The camp you are standing in, or 0. */
  get atCamp() { for (let z = 1; z < 8; z++) if (this.f.outposts[z] && Math.hypot(W.camps[z].x - this.p.x, W.camps[z].z - this.p.z) < (z === 1 ? 24 : 13)) return z; return 0 }
  /** What crafting can use: MOTE beams materials over from the locker, wherever you are. */
  has(id) { return this.inPack(id) + (this.p.locker[id] ?? 0) }
  tier(slot) { const g = this.p.gear[slot]; return g ? ITEMS[g].tier : 0 }
  get armour() { return ['body', 'helm'].reduce((a, s) => a + (this.p.gear[s] ? ITEMS[this.p.gear[s]].armour : 0), 0) }
  wear(id) { const g = ITEMS[id], old = this.p.gear[g.slot]; if (this.inPack(id)) this.takePack(id, 1); else if (this.p.locker[id]) this.spend(id, 1); else return; this.p.gear[g.slot] = id; if (old) this.give(old, 1); this.emit('gear'); this.emit('sound', { s: 'equip' }) }
  get reachZone() { let z = 1; while (this.f.gates[z]) z++; return z }

  // -- stations -------------------------------------------------------------------------------------------------------
  /** Where you can use a station: [{x,z,zone}] */
  stationsOf(id) { if (id === 'cradle') return this.f.stations.cradle ? [{ ...W.camps[1].slots.cradle, zone: 1 }] : []; const out = []; if (this.f.stations[id]) out.push({ ...W.camps[1].slots[id], zone: 1 }); if (id === 'fire' || id === 'bench') for (let z = 2; z < 8; z++) if (this.f.outposts[z]) out.push({ ...W.camps[z].slots[id], zone: z }); return out }
  nearStation(id) { return !id || this.stationsOf(id).some((s) => dist(s, this.p) < (id === 'cradle' ? 7 : 3.6)) }
  /** Why a recipe cannot be made right now, or null. */
  blocker(id, times = 1) {
    const r = RECIPES[id]; if (!r) return 'Unknown'
    if (r.build === 'station' && this.f.stations[id]) return 'Already built'; if (r.build === 'part' && this.f.parts[id]) return 'Already installed'; if (r.build === 'outpost' && this.f.outposts[+id.slice(7)]) return 'Already built'
    if (r.build === 'outpost' && +id.slice(7) > this.reachZone) return 'You have not reached this zone yet'
    if (this.lv(r.skill) < r.level) return `Needs ${SKILLS[r.skill].name} ${r.level}`
    if (r.at && !this.stationsOf(r.at).length) return `Build a ${STATIONS[r.at].name.toLowerCase()} first`
    for (const [k, n] of Object.entries(r.cost)) if (this.has(k) < n * times) return `Needs ${n * times} ${nameOf(k)}`
    if (r.build) { const s = this.siteOf(id); if (dist(s, this.p) > (id === 'cradle' || r.build === 'part' ? 8 : 4)) return 'Stand at the building site' } else if (!this.nearStation(r.at)) return `Stand at a ${STATIONS[r.at].name.toLowerCase()}`
    return null
  }
  siteOf(id) { const r = RECIPES[id]; return r.build === 'outpost' ? { ...W.camps[+id.slice(7)].slots.fire } : r.build === 'part' ? W.camps[1].slots.cradle : W.camps[1].slots[id] }
  canTimes(id) { let n = 99; for (const [k, c] of Object.entries(RECIPES[id].cost)) n = Math.min(n, Math.floor(this.has(k) / c)); return n }

  // -- commands ---------------------------------------------------------------------------------------------------------
  stop() { this.act = null; this.path = []; this.steer = null }
  moveTo(x, z, limit = 60000) { this.stop(); this.foeHold = this.time + 0.5; this.path = W.findPath(this.p.x, this.p.z, x, z, 0, limit) ?? [] }
  /** Keep heading for a point that keeps moving: straight at it when the way is clear, round things when it is not. Call it every frame. */
  follow(x, z) {
    const p = this.p, d = Math.hypot(x - p.x, z - p.z); if (d < 0.6) { this.stop(); return }
    if (this.time < (this.around ?? 0) && this.path.length) return
    let clear = true; for (let s = 0.3; s < d && clear; s += 0.3) clear = !W.isBlocked(p.x + ((x - p.x) / d) * s, p.z + ((z - p.z) / d) * s)
    if (clear) this.setSteer(x - p.x, z - p.z); else { this.around = this.time + 0.25; this.moveTo(x, z, 5000) }
  }
  setSteer(dx, dz) { if (!dx && !dz) { this.steer = null; return } if (this.act && this.act.kind !== 'fight') this.act = null; if (this.act?.kind === 'fight') this.act = null; this.path = []; this.steer = [dx, dz] }
  /** Walk to something and use it. */
  use(kind, id, want) {
    const o = this.find(kind, id); if (!o) return false; if (['gather', 'fight', 'study'].includes(kind) && this.act?.kind === kind && this.act.id === id) return true; this.stop(); this.act = { kind, id, o, t: 0, go: true }; if (kind === 'fight') this.foe = id
    if (kind === 'gather') { const why = this.gatherBlock(o); if (why) { this.say(why, 'bad'); this.act = null; return false } this.act.want = want ?? this.wanted(o.type) }
    return this.approach()
  }
  find(kind, id) {
    const F = { gather: () => this.nodeById.get(id), fight: () => { const m = this.mobById.get(id); return m && !m.dead ? m : null }, talk: () => W.npcs.find((n) => n.id === id), study: () => W.landmarks.find((l) => l.id === id), pod: () => W.pods.find((p) => p.id === id), gate: () => W.GATES[id], station: () => { const [z, s] = id.split(':'); return { ...W.camps[z].slots[s], zone: +z, st: s } }, grave: () => this.f.grave }
    return F[kind]?.()
  }
  range(a = this.act) { const o = a.o; return a.kind === 'fight' ? (ITEMS[this.p.gear.weapon]?.range ?? 1.5) + MOBS[o.type].r : { gather: NODES[o.type]?.kind === 'fish' ? 2.3 : 1.75, talk: 2, study: 5, pod: 1.9, gate: 3, grave: 1.6, station: a.o.st === 'cradle' ? 5.6 : a.o.st === 'beacon' ? 1.2 : 2.1 }[a.kind] }
  /** In reach: a fight opens with an almost immediate blow, as long as the last one is far enough back. */
  ready(a) { a.t = a.kind === 'fight' ? SWING - Math.max(WINDUP, (this.nextHit ?? 0) - this.time) : 0; a.tries = 0 }
  approach() {
    const a = this.act, r = this.range(); if (dist(this.p, a.o) <= r) { this.path = []; if (a.go) { a.go = false; this.ready(a) } return true }
    const p = W.findPath(this.p.x, this.p.z, a.o.x, a.o.z, r - 0.15); if (!p) { this.say('You cannot get there from here.', 'bad'); this.act = null; return false }
    this.path = p; a.go = true; a.px = a.o.x; a.pz = a.o.z; return true
  }
  gatherBlock(n) {
    const d = NODES[n.type], g = GATHER[d.kind]
    if (this.lv(d.skill) < d.level) return `Needs ${SKILLS[d.skill].name} ${d.level}. You are ${this.lv(d.skill)}.`
    if (g.tool && this.tier(g.tool) < d.tier) return d.kind === 'fish' || d.kind === 'crit' ? `Needs a ${nameOf(g.tool + d.tier).toLowerCase()}.` : `Needs a ${nameOf(g.tool + d.tier).toLowerCase()} or better.`
    return null
  }
  craft(id, times = 1) {
    const why = this.blocker(id); if (why) { this.say(why + '.', 'bad'); return false }
    const r = RECIPES[id]; const n = r.build || ['gear', 'key'].includes(ITEMS[id].kind) ? 1 : Math.min(times, this.canTimes(id)); this.stop(); const s = r.build ? this.siteOf(id) : this.stationsOf(r.at ?? '').sort((a, b) => dist(a, this.p) - dist(b, this.p))[0]; if (s) this.p.dir = Math.atan2(s.x - this.p.x, s.z - this.p.z); 
    if (r.build) this.finishCraft(id, 1); else this.act = { kind: 'craft', id, n, done: 0, t: 0, secs: ['gear', 'key'].includes(ITEMS[id].kind) ? MAKE_BIG : MAKE }; return true
  }
  /** Seconds per swing, or per thing made. Focus speeds up the work, not the fighting. */
  get cycle() { const a = this.act; return a?.kind === 'fight' ? SWING : (a?.kind === 'craft' ? a.secs : CYCLE) * (this.buff('focus') || this.buff('nexus') ? 0.87 : 1) }
  /** How far through a mouthful you are, 0 to 1, or null when you are free to eat again. */
  get eating() { return this.ate && this.time < this.eatT ? 1 - (this.eatT - this.time) / EAT : null }
  eat(id) {
    if (!id) { const f = this.p.pack.filter((s) => ITEMS[s.id].heal && ITEMS[s.id].kind !== 'serum').sort((a, b) => ITEMS[a.id].heal - ITEMS[b.id].heal), miss = this.maxHp - this.p.hp; id = (f.find((s) => ITEMS[s.id].heal >= miss) ?? f.at(-1))?.id ?? (this.inPack('serum1') ? 'serum1' : null) }
    const it = ITEMS[id]; if (!it || !this.inPack(id)) { this.say('You have nothing to eat.', 'bad'); return false } if (this.time < this.eatT) return false
    if (!it.heal && !it.buff) return false; this.takePack(id, 1); this.eatT = this.time + EAT; this.ate = id
    if (it.heal) { this.p.hp = Math.min(this.maxHp, this.p.hp + it.heal); this.emit('heal', { n: it.heal }) } if (it.feed) this.p.feed = Math.min(100, this.p.feed + it.feed); if (it.buff) { this.p.buffs[it.buff] = it.secs; this.say(`${BUFFS[it.buff][0]}: ${BUFFS[it.buff][1].toLowerCase()} for ${it.secs / 60} minutes.`, 'good') }
    this.emit('sound', { s: it.kind === 'serum' ? 'drink' : 'eat' }); return true
  }
  drop(i) { const s = this.p.pack[i]; if (s && !['key', 'trophy'].includes(ITEMS[s.id].kind)) this.p.pack.splice(i, 1) }
  store(id, n = 999) { if (!this.atCamp) return; const k = Math.min(n, this.inPack(id)); this.takePack(id, k); if (k) this.p.locker[id] = (this.p.locker[id] ?? 0) + k }
  fetch(id, n = 999) { if (!this.atCamp) return; const k = Math.min(n, this.p.locker[id] ?? 0), l = k - this.add(id, k, true); this.p.locker[id] -= l; if (this.p.locker[id] <= 0) delete this.p.locker[id] }
  storeAll() { for (const id of new Set(this.p.pack.map((s) => s.id))) if (!['food', 'serum', 'key', 'gear'].includes(ITEMS[id].kind)) this.store(id) }
  travel(z) { if (!this.f.outposts[z] || !this.nearBeacon) return false; this.stop(); this.act = { kind: 'beam', to: z, t: 0, secs: 1.4 }; this.emit('sound', { s: 'beam' }); return true }
  recall() { if (this.f.recall > 0) { this.say(`Recall is charging: ${Math.ceil(this.f.recall)} seconds.`, 'bad'); return false } if (this.time - this.lastHurt < 5) { this.say('Not while you are being attacked.', 'bad'); return false } this.stop(); this.act = { kind: 'beam', to: 1, t: 0, secs: 3, recall: true }; this.emit('sound', { s: 'beam' }); return true }
  get nearBeacon() { for (let z = 1; z < 8; z++) if (this.f.outposts[z] && dist(W.camps[z].slots.beacon, this.p) < 3) return z; return 0 }
  accept(id) { const t = TASK[id]; if (this.f.tasks[id] || !this.f.met[t.npc]) return; this.f.tasks[id] = { s: 'on', n: 0 }; this.emit('task', { id, s: 'on' }); this.checkTasks() }
  turnIn(id) {
    const t = TASK[id], g = t.goal; if (this.f.tasks[id]?.s !== 'on' || !g.deliver || this.count(g.deliver) < g.n) return false
    this.spend(g.deliver, g.n); this.finishTask(t); return true
  }
  buy(z, id, n = 1) { const c = priceOf(id) * n; if (this.p.beads < c || !SHOP(z).includes(id)) return false; if (this.add(id, n)) { this.say('Your pack is full.', 'bad') } this.p.beads -= c; this.emit('sound', { s: 'coin' }); return true }
  sell(id, n = 1) { n = Math.min(n, this.inPack(id)); if (!n || !ITEMS[id].value) return false; this.takePack(id, n); this.p.beads += sellOf(id) * n; this.emit('sound', { s: 'coin' }); return true }

  // -- time ---------------------------------------------------------------------------------------------------------------
  step(dt) {
    this.time += dt; const p = this.p; if (this.f.recall > 0) this.f.recall -= dt
    for (const k in p.buffs) if ((p.buffs[k] -= dt) <= 0) { delete p.buffs[k]; this.say(`${BUFFS[k][0]} wears off.`) }
    p.feed = Math.max(0, p.feed - dt / 15); const calm = this.time - this.lastHurt > 6; p.hp = Math.min(this.maxHp, p.hp + dt * this.maxHp * (p.feed > 40 ? 0.007 : p.feed > 0 ? 0.0035 : 0) * (calm ? 2.6 : 0.6))
    this.move(dt); this.work(dt); this.mobsStep(dt); this.nodesStep(dt); this.reveal()
    if ((this.tick = (this.tick ?? 0) + dt) > 0.25) { this.tick = 0; this.checkStory(); this.checkTasks() }
  }
  get speed() { return 4.9 * (this.buff('swift') || this.buff('nexus') ? 1.25 : 1) * (this.p.feed <= 0 ? 0.88 : 1) }
  move(dt) {
    const p = this.p; let d = this.speed * dt; p.moving = false
    if (this.steer) { const [dx, dz] = this.steer, L = Math.hypot(dx, dz), nx = p.x + (dx / L) * d, nz = p.z + (dz / L) * d; p.dir = Math.atan2(dx, dz); if (!W.isBlocked(nx, nz)) { p.x = nx; p.z = nz; p.moving = true } else if (!W.isBlocked(nx, p.z)) { p.x = nx; p.moving = true } else if (!W.isBlocked(p.x, nz)) { p.z = nz; p.moving = true } this.idle = 0; return }
    const a = this.act
    if (a?.kind === 'fight' && a.go && this.path.length && dist(p, a.o) <= this.range() - 0.1) { this.path = []; a.go = false; this.ready(a) }
    while (d > 0 && this.path.length) { const [x, z] = this.path[0], L = Math.hypot(x - p.x, z - p.z); p.moving = true; if (L > 0.01) p.dir = Math.atan2(x - p.x, z - p.z); if (L <= d) { p.x = x; p.z = z; d -= L; this.path.shift() } else { p.x += ((x - p.x) / L) * d; p.z += ((z - p.z) / L) * d; d = 0 } }
    if (p.moving) this.idle = 0; else this.idle += dt
    if (a?.go && !this.path.length) { if (dist(p, a.o) <= this.range() + 0.2) { a.go = false; this.ready(a) } else if ((a.tries = (a.tries ?? 0) + 1) < 40 || a.kind === 'fight') this.approach(); else this.act = null }
  }
  work(dt) {
    const a = this.act
    if (!a) { // swing back at whatever is chewing on you, once you have stopped moving and the ground is safe
      const m = this.foe && this.mobById.get(this.foe); if (m && !m.dead && m.aggro && this.idle > 0.35 && dist(m, this.p) < 9 && this.p.gear.weapon && !this.marks.some((k) => Math.hypot(k.x - this.p.x, k.z - this.p.z) < k.r + 1.2 || Math.hypot(k.x - m.x, k.z - m.z) < k.r + 1)) this.use('fight', m.id); return
    }
    if (a.go) { if (a.kind === 'fight' && Math.hypot(a.o.x - a.px, a.o.z - a.pz) > 1.2) this.approach(); return }
    if (a.o && a.kind !== 'station') this.p.dir = Math.atan2(a.o.x - this.p.x, a.o.z - this.p.z)
    if (a.kind === 'beam') { a.t += dt; if (a.t >= a.secs) { const c = W.camps[a.to].slots.beacon; this.p.x = c.x; this.p.z = c.z + 1; if (a.recall) this.f.recall = RECALL; this.f.camp = a.to; this.act = null; this.emit('beamed'); this.reveal(true) } return }
    if (a.kind === 'talk') { this.f.met[a.id] = true; this.emit('talk', { id: a.id }); this.act = null; return }
    if (a.kind === 'station') { this.emit('station', { zone: a.o.zone, st: a.o.st }); this.act = null; return }
    if (a.kind === 'pod') { this.openPod(a.o); this.act = null; return }
    if (a.kind === 'gate') { this.openGate(a.id); this.act = null; return }
    if (a.kind === 'grave') { const g = this.f.grave; for (const s of g.items) this.give(s.id, s.n); this.f.grave = null; this.say('You recover your materials.', 'good'); this.emit('sound', { s: 'pod' }); this.act = null; return }
    if (a.kind === 'fight') { if (a.o.dead) { this.act = null; return } if (dist(this.p, a.o) > this.range() + (SWING - a.t <= WINDUP ? 1.4 : 0.5)) { this.approach(); return } }
    a.t += dt; if (a.t < this.cycle) return
    if (a.kind === 'craft') { a.t = 0; this.finishCraft(a.id, 1); if (++a.done >= a.n || this.act !== a) { if (this.act === a) this.act = null; return } const why = this.blocker(a.id); if (why) { this.say(why + '.', 'bad'); this.act = null } return }
    a.t = 0; if (a.kind === 'gather') this.gatherHit(a); else if (a.kind === 'fight') this.strike(a.o)
    else if (a.kind === 'study') { const l = a.o; this.act = null; if (this.f.studied[l.id]) { this.say(`${W.LM_NAME[l.id]}: MOTE already has this on file.`); return } this.f.studied[l.id] = true; this.gain('xenology', XPZ[l.zone] * 7); this.give('data', 2); this.say(`You study ${W.LM_NAME[l.id]}.`, 'good'); this.emit('sound', { s: 'scan' }) }
  }
  /** Every swing lands, and half of them bring up two. */
  gatherHit(a) {
    const n = a.o, d = NODES[n.type]
    this.emit('swing', { kind: d.kind, x: n.x, z: n.z, zone: d.zone })
    const k = this.rnd() < 0.5 ? 2 : 1, left = this.add(d.item, k); if (left === k) { this.say('Your pack is full.', 'bad'); this.emit('sound', { s: 'full' }); this.act = null; return }
    this.gain(d.skill, d.xp * 1.35); this.tally('gather', n.type, 1); n.left--
    if (a.want && this.isMet(a.want)) { a.want = this.wanted(n.type); if (!a.want) { this.act = null; this.say(`That is enough ${d.name.toLowerCase()} for now.`, 'good') } }
    if (n.left <= 0) { n.back = this.time + 26 + this.rnd() * 10; this.emit('spent', { id: n.id }); this.act = null } // the next one is the player's to choose
  }
  /** What the guide wants from this kind of node right now, or undefined if you are gathering for yourself. */
  wanted(type) { const n = this.guide(); return n?.do === 'gather' && n.need && (n.type === type || n.need.item === NODES[type].item) ? n.need : undefined }
  isMet(w) { return w.item ? this.count(w.item) >= w.n : w.skill ? this.lv(w.skill) >= w.level : (this.f.tasks[w.task]?.s === 'done' || this.f.tasks[w.task]?.n >= w.n) }
  nearest(type, from = this.p, max = 1e9) { let b = null, bd = max; for (const n of this.byType[type]) if (!n.back) { const q = dist(n, from); if (q < bd) { bd = q; b = n } } return b }
  strike(m) {
    const M = MOBS[m.type], w = ITEMS[this.p.gear.weapon], c = this.lv('combat'); m.aggro = true; m.calm = 0; this.nextHit = this.time + SWING; this.emit('attack', { gun: !!w?.gun, id: m.id })
    let n = (w?.power ?? 2) * (1 + c * 0.02) * (0.8 + this.rnd() * 0.4) * 1.45; if (this.buff('fury') || this.buff('nexus')) n *= 1.25
    n = Math.max(1, Math.round(n)); m.hp -= n; this.emit('hit', { id: m.id, n })
    if (m.hp <= 0) this.slay(m, M)
  }
  slay(m, M) {
    m.dead = this.time + (M.boss ? 240 : 32); m.aggro = false; m.hp = 0; this.marks = this.marks.filter((k) => k.src !== m.id); if (this.act?.o === m) this.act = null; this.foe = null
    this.emit('death', { id: m.id }); const x = XPZ[M.zone] * (M.boss ? 14 : 2.7 + (m.type.endsWith('b') ? 0.7 : 0)); this.gain('combat', x); this.gain('vitality', x * 0.55)
    for (const [id, c] of Object.entries(M.drops)) if (this.rnd() < c) this.give(id, 1)
    if (M.boss) { this.p.beads += 40 * M.zone; this.say(`${M.name} falls.`, 'good') } this.f.kills[m.type] = (this.f.kills[m.type] ?? 0) + 1; this.tally('kill', m.type, 1)
  }
  /** Puts up a building, or finishes one piece of a batch. */
  finishCraft(id, times) {
    const r = RECIPES[id]; for (const [k, n] of Object.entries(r.cost)) this.spend(k, n * times)
    this.gain(r.skill, r.xp * times * 1.12); this.f.made[id] = (this.f.made[id] ?? 0) + times
    if (r.build) { const kind = r.build; if (kind === 'station') this.f.stations[id] = true; else if (kind === 'part') this.f.parts[id] = true; else { const z = +id.slice(7); this.f.outposts[z] = true; this.f.camp = z } this.emit('built', { id, kind }); this.say(`Built: ${nameOf(id)}.`, 'good') } else {
      const it = ITEMS[id]
      if (it.kind === 'gear' && (!this.p.gear[it.slot] || ITEMS[this.p.gear[it.slot]].tier < it.tier)) { const old = this.p.gear[it.slot]; this.p.gear[it.slot] = id; if (old) { this.p.locker[old] = (this.p.locker[old] ?? 0) + 1 } this.emit('gear'); this.emit('item', { id, n: 1 }); this.say(`You equip the ${it.name.toLowerCase()}.`, 'good') } else this.give(id, r.n * times)
      this.emit('made', { id })
    }
  }
  openPod(o) {
    if (this.f.pods[o.id]) { this.say('Empty.'); return } this.f.pods[o.id] = true; const z = o.zone, n = Object.keys(this.f.pods).length
    this.give('scrap', 4); this.give(z > 1 ? 'bar' + (z - 1) : 'min1', 3); this.give(z > 1 ? 'stew' + (z - 1) : 'serum1', 2); this.p.beads += 15 * z; this.gain('engineering', XPZ[z] * 3); this.say(`Supply pod opened. +${15 * z} beads.`, 'good'); this.say(LOGS[(n - 1) % LOGS.length], 'lore'); this.emit('sound', { s: 'pod' }); this.emit('pod', { id: o.id })
  }
  openGate(n) {
    if (this.f.gates[n]) return; const key = ['', 'cutter', 'respirator', 'bridge', 'thermal', 'thermcore', 'phasekey'][n], q = STORY.find((s) => s.goal.gate === n), low = Object.entries(q.req).filter(([s, l]) => this.lv(s) < l)
    if (!this.count(key)) { this.say(`You need a ${nameOf(key).toLowerCase()} to pass.`, 'bad'); this.emit('sound', { s: 'full' }); return }
    if (low.length) { this.say(`You are not ready: needs ${low.map(([s, l]) => `${SKILLS[s].name} ${l}`).join(', ')}.`, 'bad'); this.emit('sound', { s: 'full' }); return }
    this.f.gates[n] = true; W.setGate(n, true); this.emit('gate', { n }); this.say(`The way to ${ZONES[n + 1].name} is open.`, 'good')
  }
  launch() { if (STORY[this.f.step]?.id !== 'launch' || this.missing(STORY[this.f.step]).length) return false; this.f.won = true; this.f.wonAt = this.time; this.f.step = STORY.length; this.emit('won'); return true }

  nodesStep() { if ((this.nt = (this.nt ?? 0) + 1) % 5) return; for (const n of this.nodes) if (n.back && n.back < this.time) { n.back = 0; n.left = this.hits(n); this.emit('grown', { id: n.id }) } }
  hurt(n, src) {
    n *= 1 - this.armour / (this.armour + 60); if (this.buff('stone')) n *= 0.65; else if (this.buff('guard')) n *= 0.75
    n = Math.max(1, Math.round(n)); this.p.hp -= n; this.lastHurt = this.time; this.emit('hurt', { n }); if (src && !this.act && !this.foe) this.foe = src.id
    if (this.act && ['gather', 'study', 'craft'].includes(this.act.kind) && src) this.foe = src.id
    if (this.p.hp <= 0) this.die()
  }
  die() {
    this.f.deaths++; const lost = this.p.pack.filter((s) => ['material', 'raw food', 'part', 'trade good'].includes(ITEMS[s.id].kind)); this.p.pack = this.p.pack.filter((s) => !lost.includes(s))
    if (lost.length) { const old = this.f.grave; this.f.grave = { x: this.p.x, z: this.p.z, items: old ? [...old.items, ...lost] : lost } }
    this.emit('died', { lost: lost.length }); this.stop(); this.foe = null; for (const m of this.mobs) if (m.aggro) { m.aggro = false; m.home = true } this.marks = []
    const c = W.camps[this.f.camp].slots.beacon; this.p.x = c.x; this.p.z = c.z + 1; this.p.hp = this.maxHp; this.p.feed = Math.max(30, this.p.feed); this.lastHurt = -99; this.reveal(true)
  }
  mobsStep(dt) {
    const p = this.p
    for (const m of this.mobs) {
      const M = MOBS[m.type]
      if (m.dead) { if (this.time > m.dead) { Object.assign(m, { dead: 0, hp: m.max, x: m.hx, z: m.hz, aggro: false, home: false }); this.emit('spawn', { id: m.id }) } continue }
      const d = dist(m, p); m.moving = false; if (d > 34 && !m.aggro) continue
      if (!m.aggro && !m.home && M.sight && d < M.sight && (M.boss ? this.f.step >= STORY.findIndex((s) => s.goal.kill === m.type) || d < 5 : this.lv('combat') < M.level + 9) && !this.f.won && !this.atCamp) { m.aggro = true; m.calm = 0; this.emit('aggro', { id: m.id }) }
      const go = (x, z, v) => { const L = Math.hypot(x - m.x, z - m.z); if (L < 0.05) return true; const s = Math.min(L, v * dt), nx = m.x + ((x - m.x) / L) * s, nz = m.z + ((z - m.z) / L) * s; m.dir = Math.atan2(x - m.x, z - m.z); if (M.boss || !W.isBlocked(nx, nz)) { m.x = nx; m.z = nz } else if (!W.isBlocked(nx, m.z) && Math.abs(x - m.x) > 0.2) m.x = nx; else if (!W.isBlocked(m.x, nz) && Math.abs(z - m.z) > 0.2) m.z = nz; else { m.stuck += dt; return false } m.moving = true; return L <= s }
      if (m.home) { m.hp = Math.min(m.max, m.hp + m.max * dt * (M.boss ? 0.04 : 0.3)); m.stuck = Math.max(0, m.stuck); if (go(m.hx, m.hz, 4.5) || m.stuck > 2) { m.x = m.hx; m.z = m.hz; m.home = false; m.stuck = 0 } continue }
      if (m.aggro) {
        const lead = Math.hypot(m.x - m.hx, m.z - m.hz); if (lead > (M.boss ? 30 : 17) || d > (M.boss ? 26 : 20) || m.stuck > 4 || this.f.won) { m.aggro = false; m.home = true; m.stuck = 0; continue }
        const tele = this.marks.some((k) => k.src === m.id && k.hold)
        if (M.special && !tele && d < 8) { m.sp -= dt; if (m.sp <= 0) { this.special(m, M); m.sp = M.boss ? 5.2 : 7.5 } }
        if (tele) { m.wind = true; continue } m.wind = false
        const reach = M.range + 0.35; if (d > reach) { if (M.speed) go(p.x, p.z, M.speed * 1.25); m.hit = Math.max(m.hit, 0.5) } else { m.dir = Math.atan2(p.x - m.x, p.z - m.z); m.stuck = 0; m.hit -= dt; if (m.hit <= 0) { m.hit = M.rate; this.emit('bite', { id: m.id }); if (this.rnd() < 0.72) this.hurt(M.dmg * (0.7 + this.rnd() * 0.6), m); else this.emit('hurt', { n: 0 }) } }
        if (!M.speed && d > 9) { m.calm = (m.calm ?? 0) + dt; if (m.calm > 4) { m.aggro = false; m.home = true } }
        continue
      }
      if (this.act?.kind === 'fight' && this.act.o === m && d < 9) { m.dir = Math.atan2(p.x - m.x, p.z - m.z); continue } // it has seen you coming and holds its ground
      if (!M.boss) { m.wait -= dt; if (m.wait <= 0) { if (go(m.tx, m.tz, 1.1) || m.stuck > 0.6) { m.stuck = 0; m.wait = 2 + this.rnd() * 5; m.tx = m.hx + (this.rnd() - 0.5) * 7; m.tz = m.hz + (this.rnd() - 0.5) * 7 } } }
    }
    for (const k of this.marks) { k.t += dt; if (k.t >= k.dur && !k.done) { k.done = true; this.emit('boom', { x: k.x, z: k.z, r: k.r }); if (Math.hypot(k.x - p.x, k.z - p.z) < k.r) this.hurt(k.dmg, this.mobById.get(k.src)); if (k.dash) { const m = this.mobById.get(k.src); if (!W.isBlocked(k.x, k.z)) { m.x = k.x; m.z = k.z } } } }
    this.marks = this.marks.filter((k) => !k.done)
  }
  special(m, M) {
    const p = this.p, add = (x, z, r, dur, mult, more = {}) => this.marks.push({ x, z, r, t: 0, dur, dmg: M.dmg * mult, src: m.id, ...more }); this.emit('sound', { s: 'warn' })
    if (M.special === 'slam') add(m.x, m.z, 2.5, 1.25, 2, { hold: true }); if (M.special === 'charge') add(p.x, p.z, 2.3, 1.3, 2.2, { hold: true, dash: true })
    if (M.special === 'spores') { add(p.x, p.z, 2, 1.4, 1.9); for (let i = 0; i < 4; i++) { const a = this.rnd() * 6.28, r = 2.5 + this.rnd() * 3; add(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, 1.8, 1.5 + i * 0.15, 1.9) } }
    if (M.special === 'volley') for (let i = 0; i < 3; i++) add(p.x + (this.rnd() - 0.5) * i * 3, p.z + (this.rnd() - 0.5) * i * 3, 1.9, 1.3 + i * 0.45, 1.7)
    if (M.special === 'quake') add(m.x, m.z, 5, 1.9, 2.5, { hold: true })
  }

  // -- fog of war ------------------------------------------------------------------------------------------------------------
  reveal(force) {
    const cx = (this.p.x / 2) | 0, cz = (this.p.z / 2) | 0; if (!force && cx === this.rx && cz === this.rz) return; this.rx = cx; this.rz = cz; const R = 7.5
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, j); if (d > R + 0.5) continue; const x = cx + i, z = cz + j; if (x < 0 || z < 0 || x >= SEEN || z >= SEEN) continue; const v = Math.round(255 * clamp((R + 0.5 - d) / 1.6, 0, 1)), k = z * SEEN + x; if (v > this.seen[k]) { this.seen[k] = v; this.seenDirty = true } }
    const z = W.zoneAt(this.p.x, this.p.z); if (z !== this.zone) { this.zone = z; const first = !this.f.zones[z]; this.f.zones[z] = true; this.emit('zone', { z, first }) }
  }
  isSeen(x, z) { const k = ((z / 2) | 0) * SEEN + ((x / 2) | 0); return this.seen[k] > 90 }

  // -- quests ---------------------------------------------------------------------------------------------------------------
  tally(kind, type, n) { const s = STORY[this.f.step]; if (kind === 'kill' && s?.goal.kill === type) this.f.count += n; for (const [id, t] of Object.entries(this.f.tasks)) if (t.s === 'on' && TASK[id].goal[kind] === type) t.n += n }
  /** [how far, out of] for a goal. */
  progress(g, n) {
    if (g.item) return [Math.min(g.n, this.count(g.item)), g.n]; if (g.station) return [this.f.stations[g.station] ? 1 : 0, 1]; if (g.outpost) return [this.f.outposts[g.outpost] ? 1 : 0, 1]; if (g.part) return [this.f.parts[g.part] ? 1 : 0, 1]
    if (g.kill) return [Math.min(g.n, n ?? 0), g.n]; if (g.gather) return [Math.min(g.n, n ?? 0), g.n]; if (g.talk) return [this.f.met[g.talk] ? 1 : 0, 1]; if (g.gate) return [this.f.gates[g.gate] ? 1 : 0, 1]
    if (g.tasks) return [Math.min(g.n, TASKS.filter((t) => t.zone === g.tasks && this.f.tasks[t.id]?.s === 'done').length), g.n]
    if (g.deliver) return [Math.min(g.n, this.count(g.deliver)), g.n]; if (g.study) return [Math.min(g.n, W.landmarks.filter((l) => l.zone === g.study && this.f.studied[l.id]).length), g.n]; if (g.pods) return [Math.min(g.n, W.pods.filter((q) => q.zone === g.pods && this.f.pods[q.id]).length), g.n]
    return [0, 1]
  }
  missing(s) { return Object.entries(s.req).filter(([k, l]) => this.lv(k) < l) }
  checkStory() {
    const s = STORY[this.f.step]; if (!s || s.goal.launch) return; const [a, b] = this.progress(s.goal, this.f.count); if (a < b || this.missing(s).length) return
    this.f.step++; this.f.count = 0; const nx = STORY[this.f.step]; if (nx?.goal.kill?.startsWith('b') && this.f.kills[nx.goal.kill]) this.f.count = 1
    this.p.beads += 8 * s.ch; for (const k of Object.keys(s.req)) this.gain(k, XPZ[s.ch] * 4); this.emit('step', { done: s, next: nx, chapter: nx && nx.ch !== s.ch ? nx.ch : 0 })
  }
  finishTask(t) { this.f.tasks[t.id].s = 'done'; for (const [k, n] of Object.entries(t.reward.xp)) this.gain(k, n); this.p.beads += t.reward.beads; this.emit('task', { id: t.id, s: 'done' }); this.say(`Task done: ${t.title}. +${t.reward.beads} beads.`, 'good'); if (this.track.kind === 'task' && this.track.id === t.id) this.track = { kind: 'story' } }
  checkTasks() { for (const [id, q] of Object.entries(this.f.tasks)) if (q.s === 'on' && !TASK[id].goal.deliver) { const [a, b] = this.progress(TASK[id].goal, q.n); if (a >= b) this.finishTask(TASK[id]) } }

  // -- the guide: turns any goal into the very next thing to do, and where -------------------------------------------------------
  /** { do, x, z, text, ... } for whatever is tracked. */
  guide(t = this.track) {
    let g = null
    if (t.kind === 'task') g = this.taskNext(TASK[t.id]); else if (t.kind === 'skill') g = this.train(t.id, 99); else if (t.kind === 'recipe') g = this.recipeNext(t.id)
    if (t.kind === 'story' || !g) { const s = STORY[this.f.step]; g = s ? this.storyNext(s) : null }
    return g
  }
  recipeNext(id) { const r = RECIPES[id]; if (r.build) return this.blocker(id)?.startsWith('Already') ? null : this.make(id, 1, 0); return ITEMS[id].kind === 'gear' && this.owns(id) ? null : this.make(id, 1, 0) }
  storyNext(s) {
    const g = s.goal, [a, b] = this.progress(g, this.f.count), low = this.missing(s), first = g.kill?.startsWith('b') || g.gate || g.part || g.launch
    if (low.length && (first || a >= b)) { if (g.gate || g.part) { const pre = g.gate ? this.needItem(['', 'cutter', 'respirator', 'bridge', 'thermal', 'thermcore', 'phasekey'][g.gate], 1, 0) : null; if (pre) return pre } return this.train(low[0][0], low[0][1]) }
    if (a >= b) return null
    if (g.item) return this.needItem(g.item, g.n, 0); if (g.station || g.part) return this.make(g.station ?? g.part, 1, 0); if (g.outpost) return this.make('outpost' + g.outpost, 1, 0)
    if (g.kill) return this.provisions(g.kill) ?? this.hunt(g.kill); if (g.talk) return this.visit(g.talk, `Talk to ${NPCS[g.talk].name}`)
    if (g.tasks) { const mine = TASKS.filter((t) => t.zone === g.tasks && this.f.tasks[t.id]?.s !== 'done'), on = mine.filter((t) => this.f.tasks[t.id]?.s === 'on'); if (!on.length || on.length < b - a) return this.visit('n' + g.tasks, `Take on tasks from ${NPCS['n' + g.tasks].name}`); return this.taskNext(on[0]) }
    if (g.gate) { const q = this.needItem(['', 'cutter', 'respirator', 'bridge', 'thermal', 'thermcore', 'phasekey'][g.gate], 1, 0); return q ?? { do: 'gate', id: g.gate, ...this.pt(W.GATES[g.gate]), text: `Open the way to ${ZONES[g.gate + 1].name}` } }
    if (g.launch) return { do: 'launch', ...this.pt(W.camps[1].slots.cradle), text: 'Board the ship at the launch cradle' }
  }
  pt(o) { return { x: o.x, z: o.z } }
  visit(id, text) { return { do: 'talk', id, ...this.pt(W.npcs.find((n) => n.id === id)), text } }
  taskNext(t) {
    const q = this.f.tasks[t.id], g = t.goal; if (q?.s === 'done') return null; if (!q) return this.visit(t.npc, `Ask ${NPCS[t.npc].name} about "${t.title}"`)
    if (g.deliver) return this.needItem(g.deliver, g.n, 0) ?? this.visit(t.npc, `Bring ${g.n} ${nameOf(g.deliver)} to ${NPCS[t.npc].name}`)
    if (g.kill) return this.hunt(g.kill); if (g.gather) return this.needing(this.pickFrom(g.gather, 0), { task: t.id, n: g.n })
    const near = (l) => l.sort((a, b) => dist(a, this.p) - dist(b, this.p))[0]
    if (g.study) { const l = near(W.landmarks.filter((o) => o.zone === g.study && o.study && !this.f.studied[o.id] && !(MOBS['b' + g.study] && !this.f.kills['b' + g.study] && o.id === W.LANDMARKS[g.study][0]))); return l && { do: 'study', id: l.id, ...this.pt(l), text: `Study ${W.LM_NAME[l.id]}` } }
    if (g.pods) { const l = near(W.pods.filter((o) => o.zone === g.pods && !this.f.pods[o.id])); return l && { do: 'pod', id: l.id, ...this.pt(l), text: 'Open a supply pod' } }
  }
  /** Before a boss the guide makes sure you have the zone's weapon and armour, and something to eat. */
  provisions(type) {
    const M = MOBS[type], b = this.mobs.find((m) => m.type === type); if (!M.boss || !this.f.stations.fire || b.aggro || dist(b, this.p) < 25) return null
    for (const slot of ['weapon', 'body', 'helm']) {
      const id = slot + M.zone, r = RECIPES[id]; if (this.tier(slot) >= M.zone || this.lv(r.skill) < r.level) continue
      if (this.count(id)) return { do: 'equip', id, x: this.p.x, z: this.p.z, here: true, text: `Equip your ${nameOf(id).toLowerCase()} from the pack or locker` }
      const q = this.make(id, 1, 1); if (q && !(q.do === 'fight' && MOBS[q.mob].level >= M.level + 3)) return { ...q, text: `Get ready for a boss: ${nameOf(id).toLowerCase()}. ${q.text}` }
    }
    const n = this.p.pack.reduce((a, s) => a + (ITEMS[s.id].kind === 'food' ? s.n : 0), 0); if (n >= 4) return null
    let z = this.reachZone; while (z > 1 && (this.lv('cooking') < RECIPES['grill' + z].level || !this.toolsFor('grill' + z))) z--
    const g = this.make('grill' + z, 6 - n, 1); return g && { ...g, text: `Bring food to a boss (${n}/4). ${g.text}` }
  }
  hunt(type) { const M = MOBS[type]; if (!this.p.gear.weapon) return this.make('weapon1', 1, 1); let b = null, bd = 1e9; for (const m of this.mobs) if (m.type === type) { const d = dist(m, this.p) + (m.dead ? 60 : 0); if (d < bd) { bd = d; b = m } } return { do: 'fight', id: b.id, mob: type, ...this.pt(b), text: `Defeat ${M.boss ? M.name : `a ${M.name.toLowerCase()}`}` } }
  pickFrom(type, depth, item) {
    const d = NODES[type], g = GATHER[d.kind]
    if (this.lv(d.skill) < d.level) return this.train(d.skill, d.level, depth + 1)
    if (g.tool && this.tier(g.tool) < d.tier) { const T = [d.tier, d.tier + 1].find((t) => RECIPES[g.tool + t]); return this.make(g.tool + T, 1, depth + 1) }
    const n = this.nearest(type) ?? this.byType[type].reduce((a, b) => (a.back < b.back ? a : b)); return { do: 'gather', id: n.id, type, skill: d.skill, ...this.pt(n), text: `${g.verb} ${d.name.toLowerCase()}${item && nameOf(item) !== d.name ? ` for ${nameOf(item).toLowerCase()}` : ''}` }
  }
  /** Notes on a gathering job what it is for, so you can stop when you have it. The innermost reason wins. */
  needing(q, need) { return q?.do === 'gather' && !q.need ? { ...q, need } : q }
  needItem(id, n, depth) { return this.needing(this.findItem(id, n, depth), { item: id, n }) }
  findItem(id, n, depth) {
    if (this.count(id) >= n) return null; if (depth > 14) return null
    if (RECIPES[id]) return this.make(id, Math.ceil((n - this.count(id)) / RECIPES[id].n), depth + 1)
    const src = SOURCES[id] ?? [], can = src.filter((s) => (s.node ? NODES[s.node].zone : MOBS[s.mob].zone) <= this.reachZone)
    const nodes = can.filter((s) => s.node && this.lv(NODES[s.node].skill) >= NODES[s.node].level); if (nodes.length) { let b = null, bd = 1e9; for (const s of nodes) { const q = this.nearest(s.node); if (q && this.eta(q) < bd) { bd = this.eta(q); b = s.node } } return this.pickFrom(b ?? nodes[0].node, depth, id) }
    const mobs = can.filter((s) => s.mob).sort((a, b) => MOBS[a.mob].level - MOBS[b.mob].level); if (mobs.length) return this.hunt((mobs.findLast((s) => MOBS[s.mob].level <= this.lv('combat') + 1 && !MOBS[s.mob].boss) ?? mobs[0]).mob)
    if (can.length) return this.pickFrom(can[0].node, depth, id); return { do: 'none', x: this.p.x, z: this.p.z, text: `${nameOf(id)} is found in a later zone` }
  }
  make(id, times, depth) {
    const r = RECIPES[id]; if (depth > 14) return null
    if (this.lv(r.skill) < r.level) return this.train(r.skill, r.level, depth + 1)
    if (r.at && !this.stationsOf(r.at).length) return this.make(r.at, 1, depth + 1)
    const cost = Object.entries(r.cost).sort((a, b) => (RECIPES[b[0]] ? 1 : 0) - (RECIPES[a[0]] ? 1 : 0)); for (const [k, n] of cost) { const s = this.needItem(k, n * times, depth + 1); if (s) return s }
    const at = r.build ? this.siteOf(id) : r.at ? this.stationsOf(r.at).sort((a, b) => this.eta(a) - this.eta(b))[0] : null
    return { do: 'craft', id, times, build: !!r.build, x: at?.x ?? this.p.x, z: at?.z ?? this.p.z, here: !at, text: r.build ? (r.build === 'part' ? `Install the ${nameOf(id).toLowerCase()} at the launch cradle` : `Build: ${nameOf(id).toLowerCase()}`) : `Make ${nameOf(id).toLowerCase()}${at ? ` at a ${STATIONS[r.at].name.toLowerCase()}` : ' (Tech tree)'}` }
  }
  train(skill, level, depth = 0) {
    const L = this.lv(skill), tag = (g) => g && { ...this.needing(g, { skill, level }), train: skill, level, text: g.train ? g.text : `${g.text} (${SKILLS[skill].name} ${L}${level < 99 ? ` → ${level}` : ''})` }; if (depth > 14) return null
    if (skill === 'combat' || skill === 'vitality') { const C = this.lv('combat'), best = Object.values(MOBS).filter((m) => !m.boss && m.zone <= this.reachZone && m.level <= C + 2).sort((a, b) => b.level - a.level)[0] ?? MOBS.m1a; return tag(this.hunt(best.id)) }
    const kinds = Object.entries(GATHER).filter(([, g]) => g.skill === skill)
    if (kinds.length) { const ok = Object.values(NODES).filter((n) => n.skill === skill && n.zone <= this.reachZone && n.level <= L && (!GATHER[n.kind].tool || this.tier(GATHER[n.kind].tool) >= n.tier || this.canTool(GATHER[n.kind].tool, n.tier))).sort((a, b) => b.xp - a.xp)[0]; return tag(ok ? this.pickFrom(ok.id, depth) : this.pickFrom(Object.keys(NODES).find((k) => NODES[k].skill === skill), depth)) }
    const top = this.reachZone, pick = { cooking: (z) => 'grill' + z, metallurgy: (z) => 'bar' + z, crafting: (z) => 'charm' + z }[skill]; let id = null
    for (let z = top; z > 0 && !id; z--) if (RECIPES[pick(z)].level <= L && this.toolsFor(pick(z))) id = pick(z)
    if (!id || (skill === 'crafting' && L < 2)) id = skill === 'crafting' ? 'rope' : pick(1)
    const left = xpFor(Math.min(50, Math.min(level, L + 3))) - this.p.xp[skill]; return tag(this.make(id, clamp(Math.ceil(left / RECIPES[id].xp / 1.1), 1, 10), depth + 1))
  }
  /** Is a good enough tool within your skills to make? */
  canTool(slot, tier) { const r = [tier, tier + 1].map((t) => RECIPES[slot + t]).find(Boolean); return !!r && this.lv(r.skill) >= r.level && this.reachZone >= r.age && (!r.at || this.stationsOf(r.at).length > 0) }
  /** Could you gather a recipe's raw materials with the tools and levels you have? */
  toolsFor(id) { return Object.keys(RECIPES[id].cost).every((k) => { if (RECIPES[k]) return true; return SOURCES[k].some((s) => s.mob ? MOBS[s.mob].zone <= this.reachZone : NODES[s.node].zone <= this.reachZone && !this.gatherBlock({ type: s.node })) }) }
  /** Seconds to reach a spot, using beacons if that is quicker. */
  eta(o) { return this.route(o).secs }
  route(o) {
    const walk = W.walkDist(this.p, o), on = [1, 2, 3, 4, 5, 6, 7].filter((z) => this.f.outposts[z]); let best = { secs: walk / this.speed, via: 0 }
    if (on.length > 1 && walk > 45) { let a = null, ad = 1e9; for (const z of on) { const d = W.walkDist(this.p, W.camps[z].slots.beacon); if (d < ad) { ad = d; a = z } } for (const z of on) if (z !== a) { const s = (ad + W.walkDist(W.camps[z].slots.beacon, o)) / this.speed + 5; if (s < best.secs * 0.85) best = { secs: s, via: a, to: z } } }
    return best
  }

  // -- saving -------------------------------------------------------------------------------------------------------------------
  save() { let r = '', i = 0; const s = this.seen; while (i < s.length) { const v = s[i] >> 4; let n = 1; while (i + n < s.length && s[i + n] >> 4 === v && n < 4095) n++; r += v.toString(16) + n.toString(36) + ' '; i += n } return { v: 1, seed: (this.rnd() * 1e6) | 0, time: this.time, p: { ...this.p, moving: false }, f: this.f, track: this.track, seen: r } }
  load(s) { this.time = s.time; Object.assign(this.p, structuredClone(s.p)); Object.assign(this.f, structuredClone(s.f)); this.track = s.track; let i = 0; for (const w of s.seen.split(' ')) if (w) { const v = parseInt(w[0], 16) * 17, n = parseInt(w.slice(1), 36); this.seen.fill(v, i, i + n); i += n } }
}

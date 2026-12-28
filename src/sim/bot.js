// A middling human: follows the guide arrow, reads menus, reacts late, misses some timing presses and some dodges.
import { MOBS, ITEMS, RECIPES, NODES, GATHER, STATIONS } from './data.js'
import { STORY, TASKS } from './quests.js'
import * as W from './world.js'
export class Bot {
  constructor(game, o = {}) { this.g = game; this.o = { skill: 0.45, dodge: 0.65, think: 1, ...o }; this.wait = 0; this.log = []; this.why = {}; this.last = game.f.step }
  pause(s) { this.wait = Math.max(this.wait, s * this.o.think * (0.7 + Math.random() * 0.6)) }
  step(dt) {
    const g = this.g, p = g.p, a = g.act
    if (g.f.step !== this.last) { this.last = g.f.step; this.pause(9) }
    // dodge
    const m = g.marks.find((k) => Math.hypot(k.x - p.x, k.z - p.z) < k.r + 0.2); if (m) { if (m.dodge === undefined) m.dodge = Math.random() < this.o.dodge ? 0.35 + Math.random() * 0.25 : 99; if (m.t > m.dodge && !this.fleeing) { this.fleeing = true; let b = null, bd = 1e9; for (let i = 0; i < 16; i++) { const t = i * 0.3927, x = m.x + Math.sin(t) * (m.r + 0.9), z = m.z + Math.cos(t) * (m.r + 0.9), d = Math.hypot(x - p.x, z - p.z); if (!W.isBlocked(x, z) && !g.marks.some((k) => Math.hypot(k.x - x, k.z - z) < k.r) && d < bd) { bd = d; b = [x, z] } } if (b) g.moveTo(...b) } return } this.fleeing = false
    if (p.hp < g.maxHp * 0.45 && g.time > g.eatT && p.pack.some((s) => ITEMS[s.id].heal)) g.eat(); if (p.feed < 25 && g.time > g.eatT) { const f = p.pack.find((s) => ITEMS[s.id].feed); if (f) g.eat(f.id) }
    if (a && !a.go && a.t / g.cycle > g.window[0] + 0.05 && !a.pressed && a.dice !== a.hit) { a.dice = a.hit; if (Math.random() < this.o.skill) g.press() }
    if (this.wait > 0) { this.wait -= dt; return }
    if (a || g.path.length || (g.foe && g.mobById.get(g.foe)?.aggro && !g.mobById.get(g.foe).dead)) { this.busy = (this.busy ?? 0) + dt; if (this.goal?.do === 'gather' && a?.kind === 'gather' && this.done()) g.stop(); else return }
    this.pause(0.9); this.decide()
  }
  /** Stop gathering when the guide has moved on. */
  done() { if (((this.dn = (this.dn ?? 0) + 1) % 5)) return false; const n = this.next(); return n?.do !== 'gather' || n.type !== this.goal.type }
  /** What a sensible player does besides the arrow: food, better gear, tasks. */
  next() {
    const g = this.g, s = STORY[g.f.step]; if (!s) return null
    if (g.f.grave) return { do: 'grave', x: g.f.grave.x, z: g.f.grave.z, text: 'Recover materials' }
    let n = g.guide({ kind: 'story' }); if (!n) return null
    if (n.do === 'fight') {
      const M = MOBS[n.mob], z = Math.min(M.zone, g.reachZone), t = z
      for (const k of [['weapon', t], ['body', t - (M.boss ? 0 : 1)], ['helm', t - (M.boss ? 0 : 1)]]) if (k[1] > 0 && g.tier(k[0]) < k[1] && !(MOBS[n.mob].zone === 1 && !M.boss && k[0] !== 'weapon')) { const id = k[0] + k[1]; if (g.lv(RECIPES[id].skill) >= RECIPES[id].level) { const q = g.make(id, 1, 0); if (q && !(q.do === 'fight' && MOBS[q.mob].level >= M.level + 3)) { if (q.do !== 'fight') return q; n = q } } }
      const food = p2(g), want = MOBS[n.mob].boss ? 9 : 3; if (food < want && g.f.stations.fire && !(this.cooking = food >= want + 4)) { let fz = 1; while (fz < z && g.lv('cooking') >= RECIPES['grill' + (fz + 1)].level && g.lv('fishing') >= NODES['fish' + (fz + 1)].level && (g.tier('rod') >= NODES['fish' + (fz + 1)].tier || g.canTool('rod', NODES['fish' + (fz + 1)].tier))) fz++; const id = 'grill' + fz; const inL = g.p.locker[id] ?? 0; if (inL) return g.atCamp ? { do: 'fetch', id, x: g.p.x, z: g.p.z } : { do: 'go', ...g.pt(g.p.locker ? near(g) : near(g)), text: 'Fetch food' }; const q = g.make(id, 8, 0); if (q) return q }
    }
    return n
  }
  decide() {
    const g = this.g, n = this.next(); if (!n) return; this.goal = n; const p = g.p
    const key = (STORY[g.f.step]?.id ?? '') + ' | ' + (n.text ?? n.do).replace(/ \(.*/, ''); this.why[key] = (this.why[key] ?? 0) + 1
    if (g.slots - p.pack.length < 2) { if (g.atCamp) { this.pause(3); g.storeAll(); if (g.slots - p.pack.length < 2) for (const s of [...p.pack]) if (ITEMS[s.id].kind !== 'food' && ITEMS[s.id].kind !== 'serum') g.store(s.id); return } return this.walk(near(g)) }
    if (n.do === 'craft') { if (n.here || g.nearStation(RECIPES[n.id].at) && !n.build || (n.build && Math.hypot(n.x - p.x, n.z - p.z) < (n.id.startsWith('sp_') || n.id === 'cradle' ? 7.5 : 3.5))) { this.pause(2.5); g.craft(n.id, n.times) || this.walk(near(g)); return } return this.walk(n, n.id.startsWith('sp_') || n.id === 'cradle' ? 6.5 : 2.4) }
    if (n.do === 'equip') { this.pause(2); g.wear(n.id); return }
    if (n.do === 'fetch') { this.pause(2); g.fetch(n.id, 12); return }
    if (this.beam(n)) return
    if (n.do === 'go') return this.walk(n)
    if (n.do === 'fight') { const m = g.mobById.get(n.id); if (m.dead) return this.walk({ x: m.hx, z: m.hz }, 6); return g.use('fight', n.id) }
    if (n.do === 'talk') { if (Math.hypot(n.x - p.x, n.z - p.z) > 2.2 || !g.f.met[n.id]) { this.pause(6); return g.use('talk', n.id) } this.pause(6); const z = +n.id[1]
      for (const t of TASKS.filter((t) => t.zone === z)) { const q = g.f.tasks[t.id]; if (!q) g.accept(t.id); else if (q.s === 'on' && t.goal.deliver && g.count(t.goal.deliver) >= t.goal.n) { if (g.inPack(t.goal.deliver) < t.goal.n) { this.fetchFor = t; const c = near(g); if (g.atCamp) g.fetch(t.goal.deliver, t.goal.n); else this.walk(c); return } g.turnIn(t.id) } } g.act = null; return }
    if (n.do === 'launch') { if (Math.hypot(n.x - p.x, n.z - p.z) > 6) return this.walk(n, 5.5); g.launch(); return }
    if (n.do === 'grave') return g.use('grave'); if (['gather', 'study', 'pod', 'gate'].includes(n.do)) return g.use(n.do, n.id)
  }
  beam(n) {
    const g = this.g, c = this.g.f, dl = n.do === 'talk' && Object.entries(c.tasks).find(([id, q]) => q.s === 'on' && TASKS.find((t) => t.id === id).npc === n.id && TASKS.find((t) => t.id === id).goal.deliver && g.count(TASKS.find((t) => t.id === id).goal.deliver) >= TASKS.find((t) => t.id === id).goal.n && g.inPack(TASKS.find((t) => t.id === id).goal.deliver) < TASKS.find((t) => t.id === id).goal.n)
    if (dl) { const t = TASKS.find((q) => q.id === dl[0]); if (g.atCamp) { this.pause(2); g.fetch(t.goal.deliver, t.goal.n); return true } this.walk(near(g)); return true }
    const r = g.route(n); if (!r.via) return false
    if (g.nearBeacon) { this.pause(2.5); g.travel(r.to); return true } if (r.via && g.f.recall <= 0 && g.route(W.camps[1].slots.beacon).secs > 25 && g.time - g.lastHurt > 5) { g.recall(); return true } const b = W.camps[r.via].slots.beacon; this.walk(b, 0.8, true); return true
  }
  walk(o, reach = 1.5, raw = false) { const g = this.g; if (!raw && this.beam({ ...o, do: 'go' })) return; const q = W.findPath(g.p.x, g.p.z, o.x, o.z, reach); if (q?.length) { g.stop(); g.path = q } else if (!q) { this.stuckAt = (this.stuckAt ?? 0) + 1; g.moveTo(o.x + Math.random() * 6 - 3, o.z + Math.random() * 6 - 3) } }
}
const p2 = (g) => g.p.pack.reduce((a, s) => a + (ITEMS[s.id].heal && ITEMS[s.id].kind === 'food' ? s.n : 0), 0)
const near = (g) => { const l = [1, 2, 3, 4, 5, 6, 7].filter((z) => g.f.outposts[z]).map((z) => W.camps[z].slots.locker); l.sort((a, b) => g.eta(a) - g.eta(b)); return l[0] }

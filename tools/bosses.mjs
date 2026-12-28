// How hard is each fight? A bot at the level the story asks for, in that zone's gear, fights each creature 40 times.
import { Game } from '../src/sim/game.js'
import { Bot } from '../src/sim/bot.js'
import { MOBS, xpFor, BASE } from '../src/sim/data.js'
import * as W from '../src/sim/world.js'
for (const M of Object.values(MOBS).filter((m) => new RegExp(process.argv[2] ?? '.').test(m.id))) {
  let win = 0, secs = 0, food = 0, N = 24, hpl = 0
  for (let i = 0; i < N; i++) {
    const g = new Game(), z = M.zone, L = M.boss ? [0, 5, 11, 17, 23, 29, 35, 40][z] : Math.max(1, M.level - 1); g.p.xp.combat = xpFor(L); g.p.xp.vitality = xpFor(Math.max(1, Math.round(L * 0.8)))
    g.p.gear = { weapon: 'weapon' + z, body: 'body' + z, helm: 'helm' + z }; g.p.hp = g.maxHp; g.f.step = 77; g.add('grill' + z, 9)
    const m = g.mobs.find((q) => q.type === M.id); let s = null; for (let r = 3; r < 9 && !s; r++) for (let a = 0; a < 6.3; a += 0.5) if (!W.isBlocked(m.x + Math.cos(a) * r, m.z + Math.sin(a) * r)) { s = [m.x + Math.cos(a) * r, m.z + Math.sin(a) * r]; break }
    g.p.x = s[0]; g.p.z = s[1]; const b = new Bot(g); b.next = () => null; g.use('fight', m.id); const t0 = g.time
    while (!m.dead && !g.f.deaths && g.time - t0 < 400) { g.step(0.1); b.step(0.1); if (!g.act && !g.path.length && !b.fleeing && g.time % 1 < 0.1) g.use('fight', m.id); g.events.length = 0 }
    if (m.dead) { win++; secs += g.time - t0; food += 9 - g.inPack('grill' + z); hpl += g.p.hp / g.maxHp }
  }
  console.log(M.id, M.name.padEnd(20), `win ${win}/${N}`, `secs ${(secs / win).toFixed(0)}`, `food ${(food / win).toFixed(1)}`, `hp left ${(100 * hpl / win).toFixed(0)}%`)
}

// Plays the whole game with a human-like bot and reports how long each chapter takes. node tools/playthrough.mjs [runs]
import { Game } from '../src/sim/game.js'
import { Bot } from '../src/sim/bot.js'
import { STORY, TASKS, CHAPTERS } from '../src/sim/quests.js'
import { SKILL_IDS } from '../src/sim/data.js'
const runs = +(process.argv[2] ?? 1), verbose = process.argv.includes('-v'), tot = []
for (let k = 0; k < runs; k++) {
  const g = new Game(), b = new Bot(g), mark = [[0, 0]], ch = {}; let last = 0, lastT = 0, stall = 0
  while (!g.f.won && g.time < 12 * 3600) {
    g.step(0.1); b.step(0.1); for (const e of g.events) if (e.t === 'died') (ch.deaths ??= []).push(STORY[g.f.step].id); g.events.length = 0
    if (g.f.step !== last) { const s = STORY[last]; ch[s.ch] = (ch[s.ch] ?? 0) + g.time - lastT; if (verbose) console.log(String(Math.round(g.time / 60)).padStart(4), 'min', s.id.padEnd(10), ((g.time - lastT) / 60).toFixed(1)); lastT = g.time; last = g.f.step; stall = g.time }
    if (g.time - stall > 3000) { console.log('STUCK at', STORY[g.f.step].id, JSON.stringify(b.next()), 'pos', g.p.x | 0, g.p.z | 0, 'pack', g.p.pack.map((s) => s.id + ':' + s.n).join(' ')); console.log(SKILL_IDS.map((s) => s + ' ' + g.lv(s)).join(', ')); console.log(Object.entries(b.why).filter(([w]) => w.startsWith(STORY[g.f.step].id)).sort((a, c) => c[1] - a[1]).slice(0, 12)); process.exit(1) }
  }
  tot.push(g.time / 3600); console.log(`run ${k + 1}: ${g.f.won ? 'WON' : 'not finished'} in ${(g.time / 3600).toFixed(2)} h, deaths ${g.f.deaths} (${ch.deaths ?? ''}), tasks ${Object.values(g.f.tasks).filter((t) => t.s === 'done').length}/${TASKS.length}`); console.log('  minutes per chapter:', [1, 2, 3, 4, 5, 6, 7].map((c) => Math.round((ch[c] ?? 0) / 60)).join(' '), '| levels:', SKILL_IDS.map((s) => s.slice(0, 5) + ' ' + g.lv(s)).join(', '))
  if (verbose) console.log(Object.entries(b.why).sort((a, c) => c[1] - a[1]).slice(0, 25))
}
if (runs > 1) console.log('average', (tot.reduce((a, b) => a + b) / runs).toFixed(2), 'h')

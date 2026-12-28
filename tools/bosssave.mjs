// node tools/bosssave.mjs <story step>: plays to that step and adds the state to shots/saves.json for tools/shots/hands.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { Game } from '../src/sim/game.js'
import { Bot } from '../src/sim/bot.js'
import { STORY } from '../src/sim/quests.js'
const id = process.argv[2], g = new Game(), b = new Bot(g); while (!g.f.won && STORY[g.f.step].id !== id) { b.step(0.05); g.step(0.05); g.events.length = 0 }
const s = JSON.parse(readFileSync('shots/saves.json')); s[id] = JSON.stringify(g.save()); writeFileSync('shots/saves.json', JSON.stringify(s)); console.log(id, 'at', (g.time / 3600).toFixed(2), JSON.stringify(g.p.gear))

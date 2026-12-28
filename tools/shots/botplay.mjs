// The bot plays the whole game inside the real client, many game seconds per frame. Saves the state at each chapter for tools/shots/hands.mjs.
import { writeFileSync } from 'node:fs'
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.waitForSelector('#new', { timeout: 60000 }); await p.click('#new'); await zz(600)
  await p.evaluate(async () => { const x = __ixora, { Bot } = x, { STORY } = x.Q, g = x.game; x.bot = new Bot(g); x.saves = {}; x.pause = false; x.worst = 0; x.frames = 0
    window.__ixoraStep = () => { if (x.pause || g.f.won) return; const t = performance.now(); for (let i = 0; i < 240 && !g.f.won && performance.now() - t < 60; i++) { x.bot.step(0.05); g.step(0.05) } if (x.ui.modal) x.ui.close(); x.frames++; const ch = STORY[g.f.step]?.ch; if (ch && !x.saves[ch]) { x.saves[ch] = JSON.stringify(g.save()); x.want = ch } } })
  let got = 0; const t0 = Date.now()
  while (Date.now() - t0 < 280000) {
    await zz(400); const s = await p.evaluate(() => { const x = __ixora, g = x.game; const w = x.want; if (w) { x.want = 0; x.pause = true } return { w, won: g.f.won, step: g.f.step, h: +(g.time / 3600).toFixed(2), d: g.f.deaths } })
    if (s.w) { console.log('chapter', s.w, 'at', s.h, 'h, step', s.step, 'deaths', s.d); await zz(1500); await shot('ch' + s.w); await p.evaluate(() => (__ixora.pause = false)); got++ }
    if (s.won) { console.log('WON at', s.h, 'h, deaths', s.d); await zz(1500); await shot('launch1'); await zz(3000); await shot('launch2'); await zz(4500); await shot('ending'); break }
  }
  writeFileSync('shots/saves.json', JSON.stringify(await p.evaluate(() => __ixora.saves)))
  console.log(JSON.stringify(await p.evaluate(() => ({ step: __ixora.game.f.step, tasks: Object.values(__ixora.game.f.tasks).filter((t) => t.s === 'done').length, geo: __ixora.view.renderer.info.memory.geometries, tex: __ixora.view.renderer.info.memory.textures, labels: document.querySelectorAll('.lab,.splat').length }))))
}

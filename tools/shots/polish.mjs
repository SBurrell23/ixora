// Panels without scrolling, day orb, guide arrow, varied checks, stop when you have enough.
import { readFileSync } from 'node:fs'
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  const s = JSON.parse(readFileSync('shots/saves.json'))[5]; await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.evaluate((s) => localStorage.setItem('ixora-save', s), s); await p.reload(); await p.waitForSelector('#cont', { timeout: 60000 }); await p.click('#cont'); await zz(900)
  await p.evaluate(() => { const { game: g, D } = __ixora; g.f.made.pack = 1; const l = Object.keys(D.ITEMS).filter((k) => D.ITEMS[k].kind === 'material'); for (const k of l) if (g.p.pack.length < 32) g.add(k, 12, true) })
  await p.evaluate(() => { const { game: g, W } = __ixora, c = W.camps[1].slots.beacon; g.p.x = c.x; g.p.z = c.z + 1; g.p.buffs = { swift: 170, guard: 100 } })
  const fits = (w) => p.evaluate((w) => { const b = document.querySelector('#body'), q = document.querySelector('#side').getBoundingClientRect(), c = document.querySelector('#buffs').getBoundingClientRect(); return `${w} ${innerWidth}x${innerHeight}: content ${b.scrollHeight} in ${b.clientHeight}, camp ${__ixora.game.atCamp}, panel top ${q.top | 0}, under map ${c.top | 0}` }, w)
  for (const [w, h] of [[1440, 860], [1920, 1080], [1366, 768], [1280, 720], [1280, 650]]) { await p.setViewport({ width: w, height: h }); for (const [k, n] of [['i', 'pack'], ['g', 'gear'], ['k', 'skills']]) { await p.keyboard.press(k); await zz(350); console.log(await fits(n)); if (w === 1440 || h === 650) await shot(`p-${n}-${h}`) } }
  await p.setViewport({ width: 1440, height: 860 })
  for (const [n, t] of [['dusk', 0.61], ['night', 0.78], ['dawn', 0.95]]) { await p.evaluate((t) => { __ixora.game.time = 840 * (20 + t) }, t); await p.mouse.move(700, 300); await zz(200); const q = await p.$eval('#clock', (e) => { const r = e.getBoundingClientRect(); return [r.x + 10, r.y + 10] }); await p.mouse.move(...q); await zz(600); await shot('p-' + n, { clip: { x: 1060, y: 0, width: 380, height: 260 } }) }
  // the arrow among trees
  await p.evaluate(() => { const { game: g, view: v, W } = __ixora; g.time = 840 * 20.2; const c = W.npcs.find((n) => n.id === 'n1'); g.f.step = 0; g.p.x = c.x; g.p.z = c.z; v.snap = true; v.dirty = true; g.track = { kind: 'skill', id: 'mining' } }); await zz(1800); await shot('p-trail')
  // ring variety and stopping, through the real client
  console.log(await p.evaluate(async () => { const { game: g, view: v } = __ixora; g.track = { kind: 'recipe', id: 'rope' }; g.p.pack = []; g.p.locker = {}; g.add('hatchet1', 0); const n = g.nearest('fib1'); g.p.x = n.x + 1.2; g.p.z = n.z; v.snap = true; g.use('gather', n.id); const w = JSON.stringify(g.act?.want), seen = new Set(), t0 = performance.now(); while (g.act && performance.now() - t0 < 60000) { seen.add(g.window.map((x) => x.toFixed(2)).join('-') + ' ' + g.cycle.toFixed(2) + 's'); await new Promise((r) => setTimeout(r, 100)) } return `want ${w}, stopped ${!g.act} with ${g.count('fib1')}; checks ${[...seen].join(' | ')}` }))
  await shot('p-stop')
}

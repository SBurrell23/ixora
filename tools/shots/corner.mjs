// The top right corner: square minimap, three equal buttons, health with food inside, N staying on the edge as the camera turns.
import { readFileSync } from 'node:fs'
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  const s = JSON.parse(readFileSync('shots/saves.json'))[5]; await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.evaluate((s) => localStorage.setItem('ixora-save', s), s); await p.reload(); await p.waitForSelector('#cont', { timeout: 60000 }); await p.click('#cont'); await zz(700)
  await p.evaluate(() => { const g = __ixora.game; g.time = 840 * 20.2; g.p.feed = 62; g.p.hp = g.maxHp * 0.7; g.p.buffs = { swift: 170 } })
  for (const [w, h] of [[1440, 860], [1280, 650], [820, 900]]) { await p.setViewport({ width: w, height: h }); await zz(400); console.log(w + 'x' + h, JSON.stringify(await p.evaluate(() => { const R = (q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) }; return { mini: R('#mini'), north: R('#north'), clock: R('#clock'), menus: R('#menus'), tabs: [...document.querySelectorAll('#menus .tab')].map((t) => [t.offsetWidth, t.scrollWidth]), orbs: R('#orbs'), buffs: R('#buffs') } }))); await shot('c-' + h, { clip: { x: Math.max(0, w - 460), y: 0, width: 460, height: 420 } }) }
  await p.setViewport({ width: 1440, height: 860 }); for (const i of [1, 2, 3]) { await p.keyboard.press('e'); await zz(900); await shot('c-turn' + i, { clip: { x: 1200, y: 0, width: 240, height: 270 } }) }
}

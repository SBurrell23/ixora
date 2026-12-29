// Text floating off the pilot must never touch the busy bubble or its label.
import { readFileSync } from 'node:fs'
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  const s = JSON.parse(readFileSync('shots/saves.json'))[5]; await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.evaluate((s) => localStorage.setItem('ixora-save', s), s); await p.reload(); await p.waitForSelector('#cont', { timeout: 60000 }); await p.click('#cont'); await zz(700)
  for (const k of ['gather', 'craft']) {
    await p.evaluate(() => __ixora.game.stop()); await zz(1200) // let the last text fade
    await p.evaluate((k) => { const { game: g, view: v, W } = __ixora, o = k === 'craft' ? W.camps[1].slots.fire : g.nearest('salv1') ?? g.nearest('wood1'); g.stop(); g.time = 840 * 20.2; g.p.pack = []; g.p.x = o.x + 1.3; g.p.z = o.z + 0.6; v.snap = v.dirty = true; if (k === 'craft') { g.add('fish1', 9, true); g.craft('grill1', 5) } else g.use('gather', o.id) }, k)
    let n = 0, hit = 0, seen = new Set(), low = -1e9; for (const t0 = Date.now(); Date.now() - t0 < 5500; ) { const r = await p.evaluate(() => { const on = document.querySelector('#busy').className === 'on', B = document.querySelector('#busy > div').getBoundingClientRect(), L = document.querySelector('#busy span'), top = L.textContent ? L.getBoundingClientRect().top : B.top; return on ? [...document.querySelectorAll('.splat')].filter((e) => e.textContent.startsWith('+')).map((e) => [e.textContent, top - e.getBoundingClientRect().bottom]) : [] }); for (const [t, gap] of r) { n++; seen.add(t); if (gap < 0) hit++; low = low === -1e9 ? gap : Math.min(low, gap) } if (r.length && !seen.has('shot')) { seen.add('shot'); await shot('s-' + k, { clip: { x: 530, y: 200, width: 380, height: 300 } }) } await zz(30) }
    console.log(k, 'looks', n, 'overlapping', hit, 'smallest gap', low.toFixed(1), [...seen].filter((x) => x !== 'shot').join(' | '))
  }
}

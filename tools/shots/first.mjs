const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); const t0 = Date.now(); await p.waitForSelector('#new', { timeout: 60000 }); console.log('loaded in', Date.now() - t0)
  await zz(2500); await shot('a-title'); await p.click('#new'); await zz(3000); await shot('a-start')
  await p.keyboard.press('t'); await zz(700); await shot('a-tech'); await p.keyboard.press('Escape'); await p.keyboard.press('m'); await zz(500); await shot('a-map'); await p.keyboard.press('Escape'); await p.keyboard.press('k'); await zz(400)
  await p.keyboard.down('d'); await zz(2500); await p.keyboard.up('d'); await shot('a-walk')
  console.log(JSON.stringify(await p.evaluate(async () => { const v = __ixora.view, i = v.renderer.info; let n = 0; const t = performance.now(); await new Promise((r) => { const f = () => (++n < 90 ? requestAnimationFrame(f) : r()); f() }); return { fps: Math.round(90000 / (performance.now() - t)), calls: i.render.calls, tris: i.render.triangles, geo: i.memory.geometries } })))
}

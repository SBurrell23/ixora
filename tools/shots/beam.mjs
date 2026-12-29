// Beaming from the map: camps glow only by a beacon, the portal cursor shows only over ones you can beam to, and a click there beams.
import assert from 'node:assert/strict'
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.waitForSelector('#new', { timeout: 60000 }); await p.click('#new'); await zz(600)
  const go = (z, off) => p.evaluate((z, off) => { const { game: g, view: v, W, ui } = __ixora, b = W.camps[z].slots.beacon; ui.close(); g.stop(); g.p.x = b.x + off; g.p.z = b.z + 1; v.snap = v.dirty = true; ui.open('map') }, z, off)
  const at = (z) => p.evaluate((z) => { const b = __ixora.W.camps[z].slots.beacon, r = document.querySelector('.map canvas').getBoundingClientRect(); return [r.x + (b.x / 512) * r.width, r.y + (b.z / 512) * r.height] }, z)
  const cur = () => p.evaluate(() => document.querySelector('.map canvas').style.cursor), hint = () => p.evaluate(() => document.querySelector('.map header').innerText)
  await go(1, 1); await zz(300); assert.match(await hint(), /Build an outpost/)
  await p.evaluate(() => { const g = __ixora.game; for (const z of [2, 3, 4, 5, 6, 7]) { g.f.outposts[z] = true; g.f.zones[z] = true } })
  await go(1, 1); await zz(300); assert.match(await hint(), /glowing camp/); await p.mouse.move(300, 300); await zz(150); await shot('b-glow')
  await p.evaluate(() => { const g = __ixora.game; g.seen.fill(255); g.seenDirty = true; for (const z of [4, 5, 6, 7]) g.f.zones[z] = true }); await zz(500)
  for (const z of [2, 3, 4, 6, 7, 5]) { await p.mouse.move(...(await at(z))); await zz(150); assert.equal(await cur(), 'var(--portal)', 'portal over camp ' + z) }
  await shot('b-hover'); assert.ok((await p.evaluate(() => getComputedStyle(document.querySelector('.map canvas')).cursor)).includes('16 16'), 'the browser accepts the cursor')
  await p.mouse.move(...(await at(1))); await zz(150); assert.equal(await cur(), '', 'not over the camp you are at'); const [x, y] = await at(5); await p.mouse.move(x + 60, y + 60); await zz(150); assert.equal(await cur(), '', 'not over open ground')
  await go(1, 9); await p.mouse.move(...(await at(3))); await zz(300); assert.equal(await cur(), '', 'not away from a beacon'); await shot('b-away'); await p.mouse.click(...(await at(3))); await zz(200); assert.equal(await p.evaluate(() => __ixora.game.act?.kind ?? null), null)
  await go(1, 1); await zz(200); const ms = await p.evaluate(() => { const t = performance.now(); for (let i = 0; i < 100; i++) __ixora.ui.drawMap(); return (performance.now() - t) / 100 }); console.log('map draw', ms.toFixed(2), 'ms')
  await p.mouse.click(...(await at(3))); await zz(2300); assert.equal(await p.evaluate(() => __ixora.game.f.camp), 3); assert.equal(await p.evaluate(() => __ixora.game.nearBeacon), 3); assert.equal(await p.evaluate(() => __ixora.ui.modal?.k ?? null), null)
  await p.evaluate(() => { const u = getComputedStyle(document.documentElement).getPropertyValue('--portal').match(/url\("(.*?)"\)/)[1]; document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;z-index:999;left:0;top:0;background:#2f7a68;padding:10px"><img src="${u}" width="32"><img src="${u}" width="192"></div>`) }); await zz(200); await shot('b-cur', { clip: { x: 0, y: 0, width: 250, height: 215 } }); console.log('beam: all ok')
}

const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot, [only]) => {
  await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.waitForSelector('#new', { timeout: 60000 }); await p.click('#new'); await zz(800)
  await p.evaluate(() => { const g = __ixora.game; g.seen.fill(255); g.seenDirty = true; g.checkStory = () => {}; g.mobsStep = () => {} })
  for (const [n, w, dx, dz, t] of [['1', 1, 0, 0, 200], ['1b', 1, 22, -26, 200], ['2', 2, 0, 0, 200], ['2b', 2, -24, 20, 650], ['3', 3, 0, 0, 200], ['3b', 3, 24, -18, 200], ['4', 4, 0, 0, 200], ['4b', 4, 20, 24, 200], ['5', 5, 0, 0, 200], ['5b', 5, -24, -10, 200], ['6', 6, 0, 0, 200], ['6b', 6, 26, 8, 650], ['7', 7, 0, 0, 200], ['7b', 7, 10, -26, 200]]) {
    if (only && !n.startsWith(only)) continue
    await p.evaluate((w, dx, dz, t) => { const { game: g, view: v, W } = __ixora, c = W.CENTRES[w]; let x = c[0] + dx, z = c[1] + dz; for (let r = 0; r < 60 && W.isBlocked(x, z); r++) { x = c[0] + dx + Math.cos(r) * r * 0.4; z = c[1] + dz + Math.sin(r) * r * 0.4 } g.p.x = x; g.p.z = z; g.stop(); g.time = t; v.snap = true; v.dirty = true; v.zoom = v.zoomT = 12 }, w, dx, dz, t); await zz(3600); await shot('z' + n)
  }
}

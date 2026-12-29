// A mouthful frame by frame: standing, with a helmet, running and fighting; food then serum. The sim clock is set by hand so each frame is exact.
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.waitForSelector('#new', { timeout: 60000 }); await p.click('#new'); await zz(600)
  await p.evaluate(() => { const { game: g, view: v, W } = __ixora, c = W.camps[1].slots.beacon; g.p.x = c.x + 1.5; g.p.z = c.z + 3; g.p.gear.weapon = 'weapon1'; g.step = () => {}; v.snap = v.dirty = true; v.zoom = v.zoomT = 2; g.p.dir = v.yaw + 0.55; g.time = 840 * 20.2; window.pose = {}; window.wire = () => { const h = v.hero; if (h.wired) return; h.wired = 1; const u = h.update.bind(h); h.update = (dt, o) => u(dt, { ...o, ...window.pose }) }; wire(); document.querySelector('#ui').style.display = 'none' })
  const clip = { x: 540, y: 170, width: 360, height: 440 }
  for (const [n, id, pose, suit] of [['stand', 'grill1', {}, 0], ['helm', 'stew1', {}, 3], ['run', 'grill1', { moving: true }, 0], ['fight', 'serum1', { mode: 'fight', t: 0.2 }, 0]]) {
    await p.evaluate((id, pose, s) => { const { game: g, view: v } = __ixora; g.p.gear.body = s ? 'body' + s : undefined; g.p.gear.helm = s ? 'helm' + s : undefined; v.suit(); wire(); window.pose = pose; g.p.pack = []; g.add(id, 1, true); g.p.hp = 5; g.eatT = 0; if (!g.eat(id)) throw Error('did not eat ' + id); window.t0 = g.time }, id, pose, suit)
    for (const k of [0.12, 0.35, 0.65, 0.98]) { await p.evaluate((k) => { __ixora.game.time = window.t0 + 1.1 * k }, k); await zz(420); await shot(`e-${n}-${k * 100 | 0}`, { clip }) }
  }
}

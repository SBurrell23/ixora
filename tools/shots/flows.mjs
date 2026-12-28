// Save and reload, death and recovery, mouse walking, camera, small window.
import assert from 'node:assert/strict'
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  const S = () => p.evaluate(() => { const g = __ixora.game, q = g.p; return { x: q.x, z: q.z, hp: q.hp, max: g.maxHp, pack: q.pack.length, grave: !!g.f.grave, step: g.f.step, wood: g.inPack('wood1'), seen: g.seen.reduce((a, v) => a + (v > 90), 0), yaw: __ixora.view.yawT, weapon: q.gear.weapon } })
  await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.waitForSelector('#new', { timeout: 60000 }); await p.click('#new'); await zz(900); const a = await S()
  await p.mouse.click(900, 560); await zz(1500); const b = await S(); assert.ok(Math.hypot(b.x - a.x, b.z - a.z) > 2, 'click walks'); await p.keyboard.press('e'); await zz(500); assert.notEqual((await S()).yaw, b.yaw, 'camera turns')
  await p.keyboard.down('w'); await zz(1200); await p.keyboard.up('w'); const c = await S(); assert.ok(Math.hypot(c.x - b.x, c.z - b.z) > 2, 'keys walk'); assert.ok(c.seen > a.seen, 'fog clears')
  await p.evaluate(() => { const g = __ixora.game; g.add('wood1', 7); g.p.gear.weapon = 'weapon1'; g.p.x = 84.5; g.p.z = 430.5; g.hurt(999) }); await zz(600); await shot('f-died'); const d = await S(); assert.ok(d.grave && d.wood === 0 && d.weapon === 'weapon1', 'death drops materials, keeps gear')
  await p.evaluate(() => { const g = __ixora.game; g.use('grave') }); await zz(6500); const e = await S(); assert.ok(!e.grave && e.wood === 7, 'materials recovered')
  await p.keyboard.press('Escape'); await zz(200); await p.click('[data-a="menu:quit"]'); await zz(300); await p.reload(); await p.waitForSelector('#cont', { timeout: 60000 }); await p.click('#cont'); await zz(800); const f = await S(); assert.ok(Math.hypot(f.x - e.x, f.z - e.z) < 1 && f.wood === 7 && f.seen >= e.seen * 0.98 && f.weapon === 'weapon1', 'reload restores the game')
  await p.setViewport({ width: 1024, height: 620 }); await zz(600); await shot('f-small'); console.log('all flows ok')
}

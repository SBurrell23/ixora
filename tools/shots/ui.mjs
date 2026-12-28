import { readFileSync } from 'node:fs'
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  const s = JSON.parse(readFileSync('shots/saves.json'))[5]; await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.evaluate((s) => localStorage.setItem('ixora-save', s), s); await p.reload(); await p.waitForSelector('#cont', { timeout: 60000 }); await p.click('#cont'); await zz(900)
  await p.keyboard.press('m'); await zz(500); await shot('u-map'); await p.keyboard.press('Escape'); await p.keyboard.press('t'); await zz(400); await p.evaluate(() => __ixora.ui.act('tech', ['sp_thrust'], {})); await zz(400); await shot('u-tech'); await p.keyboard.press('Escape')
  const open = async (k, a, n) => { await p.evaluate((k, a) => __ixora.ui.open(k, a), k, a); await zz(300); await shot(n); await p.keyboard.press('Escape'); await zz(100) }
  await open('talk', 'n4', 'u-talk'); await p.evaluate(() => { __ixora.ui.open('talk', 'n4'); __ixora.ui.act('talktab', ['trade'], {}) }); await zz(300); await shot('u-trade'); await p.keyboard.press('Escape'); await open('locker', undefined, 'u-locker'); await open('set', undefined, 'u-set'); await open('uses', 'venom', 'u-uses'); await open('ship', undefined, 'u-ship')
  await p.keyboard.press('l'); await p.evaluate(() => { const { game: g, W, view: v } = __ixora, c = W.camps[1].slots.cradle; g.p.x = c.x + 6; g.p.z = c.z; v.snap = true; v.dirty = true }); await zz(1200); await shot('u-camp')
  await p.evaluate(() => { const { game: g, W, view: v } = __ixora, m = g.mobs.find((m) => m.type === 'b4'); m.dead = 0; m.hp = m.max; g.p.x = m.x + 3; g.p.z = m.z + 2; g.seen.fill(255); g.seenDirty = true; g.p.hp = 60; v.snap = true; v.dirty = true; g.use('fight', m.id) }); await zz(6200); await shot('u-boss')
  console.log(JSON.stringify(await p.evaluate(async () => { const o = []; for (const k of ['title', 'z1', 'z2', 'z3', 'z4', 'z5', 'z6', 'z7', 'boss', 'end']) o.push(await __ixora.A.measure(k)); return o })).replaceAll('},', '},\n'))
}

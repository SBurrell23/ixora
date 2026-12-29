// The bubble over your head while you gather, study and fight; Space does nothing; it goes away when you stop.
import { readFileSync } from 'node:fs'
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  const s = JSON.parse(readFileSync('shots/saves.json'))[5]; await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.evaluate((s) => localStorage.setItem('ixora-save', s), s); await p.reload(); await p.waitForSelector('#cont', { timeout: 60000 }); await p.click('#cont'); await zz(700)
  const at = () => p.evaluate(() => { const r = document.querySelector('#busy > div').getBoundingClientRect(), i = document.querySelector('#busy img'); return { on: document.querySelector('#busy').className, x: r.x + r.width / 2, y: r.y + r.height / 2, icon: !!i?.naturalWidth, act: __ixora.game.act?.kind } })
  for (const [k, t] of [['gather', 'wood1'], ['gather', 'ore1'], ['gather', 'fish1'], ['study'], ['fight', 'm1a']]) {
    await p.evaluate((k, t) => { const { game: g, view: v, W } = __ixora; g.stop(); g.p.pack = []; g.time = 840 * 20.2; g.p.hp = g.maxHp; const o = k === 'gather' ? g.nearest(t) : k === 'study' ? W.landmarks.find((l) => !g.f.studied[l.id]) ?? W.landmarks[0] : g.mobs.find((m) => m.type === t && !m.dead); let q; for (let r = 1.3; r < 5 && !q; r += 0.4) for (let a = 0; a < 6.3 && !q; a += 0.4) if (!W.isBlocked(o.x + Math.cos(a) * r, o.z + Math.sin(a) * r)) q = [o.x + Math.cos(a) * r, o.z + Math.sin(a) * r]; g.p.x = q[0]; g.p.z = q[1]; v.snap = v.dirty = true; if (k === 'fight') o.hp = o.max = 9999; g.use(k, o.id) }, k, t)
    await zz(k === 'study' ? 900 : 1250); const b = await at(); console.log(k, t ?? '', JSON.stringify(b)); await shot(`b-${t ?? k}`, { clip: { x: Math.max(0, b.x - 190), y: Math.max(0, b.y - 110), width: 380, height: 300 } })
  }
  const swings = await p.evaluate(async () => { const g = __ixora.game, t = g.act?.t; dispatchEvent(new KeyboardEvent('keydown', { key: ' ' })); await new Promise((r) => setTimeout(r, 30)); return [t, g.act?.t] }); console.log('space ignored', swings)
  await p.evaluate(() => { __ixora.game.stop(); __ixora.game.mobs.forEach((m) => (m.aggro = false)); __ixora.game.foe = null }); await zz(400); console.log('stopped', JSON.stringify(await at()))
}

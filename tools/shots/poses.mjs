// The pilot side-on: running, idling, working and fighting. Then both cursors, drawn large and real size.
import { readFileSync } from 'node:fs'
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p, shot) => {
  const s = JSON.parse(readFileSync('shots/saves.json'))[5]; await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.evaluate((s) => localStorage.setItem('ixora-save', s), s); await p.reload(); await p.waitForSelector('#cont', { timeout: 60000 }); await p.click('#cont'); await zz(600)
  // hold the pilot still in the open and drive the rig directly, so every pose is seen from the same side
  await p.evaluate(() => { const { game: g, view: v, W } = __ixora, c = W.camps[1].slots.beacon; g.time = 840 * 20.2; g.p.x = c.x + 1.5; g.p.z = c.z + 3; g.step = () => {}; v.snap = v.dirty = true; v.zoom = v.zoomT = 2.6; g.p.dir = v.yaw + Math.PI / 2 - 0.35; const u = v.hero.update.bind(v.hero); v.hero.update = (dt, o) => u(dt, { ...o, ...window.pose }); document.querySelector('#ui').style.display = 'none' }); await zz(500)
  const clip = { x: 570, y: 200, width: 300, height: 440 }, go = async (n, o, ms) => { await p.evaluate((o) => (window.pose = o), o); await zz(ms); await shot('q-' + n, { clip }) }
  for (let i = 0; i < 4; i++) await go('run' + i, { moving: true }, i ? 170 : 600)
  await go('idle', { moving: false, mode: 'idle' }, 900)
  for (const [m, t] of [['chop', 0.72], ['chop', 0.93], ['mine', 0.72], ['pick', 0.5], ['fish', 0.6], ['craft', 0.5], ['fight', 0.6]]) await go(m + (t > 0.9 ? '2' : ''), { moving: false, mode: m, t }, 500)
  await p.evaluate(() => { const c = getComputedStyle(document.documentElement), u = (k) => c.getPropertyValue(k).match(/url\("(.*?)"\)/)[1]; document.body.innerHTML = ['--cur', '--hand'].map((k) => `<img src="${u(k)}" style="height:260px;margin:20px"><img src="${u(k)}" style="margin:20px">`).join(''); document.body.style.background = 'linear-gradient(90deg,#3f8a5a,#c09a6a)' }); await zz(300); await shot('q-cursors', { clip: { x: 0, y: 0, width: 800, height: 310 } })
}

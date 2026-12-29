// In the real client: work one node with a neighbour beside it until it runs out, then make sure nothing carries on.
const zz = (ms) => new Promise((r) => setTimeout(r, ms))
export default async (p) => {
  await p.goto((process.env.BASE ?? 'http://localhost:5180') + '/?test=1'); await p.waitForSelector('#new', { timeout: 60000 }); await p.click('#new'); await zz(600)
  await p.evaluate(() => { const g = __ixora.game, n = g.nearest('wood1'); g.wanted = () => undefined; g.p.gear.hatchet = 'hatchet1'; n.left = 2; g.p.x = n.x + 1.2; g.p.z = n.z; window.n = n; g.use('gather', n.id) })
  await zz(4600); console.log(JSON.stringify(await p.evaluate(() => { const g = __ixora.game; return { spent: !!n.back, working: !!g.act, walking: g.path.length > 0, bubble: document.querySelector('#busy').className, logs: g.count('wood1') } })))
}

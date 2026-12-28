// Checks the map: every site reachable, gates really block, counts. Writes shots/worldmap.ppm.
import * as w from '../src/sim/world.js'
import { NODES } from '../src/sim/data.js'
let t = Date.now(); w.buildWorld(); console.log('built in', Date.now() - t, 'ms')
let trees = 0, all = 0; for (const [m, l] of w.decor) { all += l.length; if (m.startsWith('t')) trees += l.length }
console.log({ nodes: w.nodes.length, mobs: w.mobSpawns.length, decor: all, trees })
const flood = () => { const S = w.SIZE, seen = new Uint8Array(S * S), q = [(w.START.z | 0) * S + (w.START.x | 0)]; seen[q[0]] = 1; while (q.length) { const c = q.pop(), i = c % S, j = (c / S) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (j + b) * S + i + a; if (i + a < 0 || i + a >= S || j + b < 0 || j + b >= S || seen[k] || w.BLOCK[k]) continue; seen[k] = 1; q.push(k) } } return seen }
let bad = 0
for (let n = 0; n < 7; n++) {
  if (n) w.setGate(n, true); const seen = flood(), S = w.SIZE, zones = new Set(); let area = 0
  for (let k = 0; k < S * S; k++) if (seen[k]) { area++; zones.add(w.ZONE[((k / S) | 0) * w.W + (k % S)]) }
  const near = (x, z, r) => { for (let j = Math.floor(z - r); j <= z + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (Math.hypot(i + 0.5 - x, j + 0.5 - z) <= r && seen[j * S + i]) return true; return false }
  const z = n + 1, miss = [...w.nodes.filter((o) => NODES[o.type].zone === z && !near(o.x, o.z, 1.9)), ...w.mobSpawns.filter((m) => +m.type[1] === z && !near(m.x, m.z, 0.8)), ...w.npcs.filter((o) => o.zone === z && !near(o.x, o.z, 1)), ...w.pods.filter((o) => o.zone === z && !near(o.x, o.z, 1.6)), ...w.landmarks.filter((o) => o.zone === z && !near(o.x, o.z, 5))]
  const kinds = {}; for (const o of w.nodes) if (NODES[o.type].zone === z) kinds[NODES[o.type].kind] = (kinds[NODES[o.type].kind] ?? 0) + 1
  const leak = [...zones].filter((q) => q > z && w.camps[q] && seen[(w.camps[q].z | 0) * S + (w.camps[q].x | 0) + 2]); if (miss.length || leak.length) bad++
  console.log(`zone ${z}: walkable ${area}`, JSON.stringify(kinds), 'unreachable', miss.map((m) => m.id).join(' ') || 'none', 'leaks to', leak.join() || 'none')
}
const { writeFileSync } = await import('node:fs'), S = w.SIZE, px = Buffer.alloc(S * S * 3), C = [[0, 0, 0], [70, 160, 130], [100, 80, 170], [150, 160, 60], [210, 120, 150], [110, 70, 60], [190, 215, 235], [220, 185, 90]]
for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, c = w.wetness(i, j) > 0.5 ? [30, 60, 110] : w.ridge(i, j) > 0.35 ? [40, 35, 45] : w.roadDist(i, j) < 1.4 ? [240, 230, 200] : C[w.zoneAt(i, j)]; px.set(w.BLOCK[k] && w.ridge(i, j) < 0.35 && w.wetness(i, j) < 0.5 ? c.map((v) => v * 0.6) : c, k * 3) }
for (const o of w.nodes) px.set([255, 60, 60], ((o.z | 0) * S + (o.x | 0)) * 3); for (const o of w.mobSpawns) px.set([255, 0, 255], ((o.z | 0) * S + (o.x | 0)) * 3)
writeFileSync('shots/worldmap.ppm', Buffer.concat([Buffer.from(`P6 ${S} ${S} 255\n`), px])); process.exit(bad ? 1 : 0)

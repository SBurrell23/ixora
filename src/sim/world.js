// The planet: always the same map. Heights, zones, water, ridges, roads, and where every tree, rock, burrow and ruin stands.
import { mulberry32, noise2, smooth } from './rng.js'
import { NODES } from './data.js'
export const SIZE = 512, WATER = -0.35, W = SIZE + 1
export const CENTRES = [null, [92, 408], [252, 424], [414, 412], [424, 252], [404, 96], [222, 88], [172, 246]]
/** Gates sit on the ridge between zone n and n+1. dir: which way you walk through. */
export const GATES = [null, { id: 'g1', n: 1, x: 172, z: 416, dir: 0 }, { id: 'g2', n: 2, x: 334, z: 418, dir: 0 }, { id: 'g3', n: 3, x: 419, z: 332, dir: 1 }, { id: 'g4', n: 4, x: 414, z: 174, dir: 1 }, { id: 'g5', n: 5, x: 313, z: 92, dir: 0 }, { id: 'g6', n: 6, x: 118, z: 150, dir: 1 }]
const H = new Float32Array(W * W), WET = new Float32Array(W * W), ROAD = new Float32Array(W * W).fill(99), CLEAR = new Float32Array(W * W).fill(99)
export const ZONE = new Uint8Array(W * W), RIDGE = new Float32Array(W * W)
/** 0 free, 1 blocked. */
export const BLOCK = new Uint8Array(SIZE * SIZE)
const at = (x, z) => Math.max(0, Math.min(SIZE, Math.round(z))) * W + Math.max(0, Math.min(SIZE, Math.round(x)))
const bil = (A, x, z) => { x = Math.max(0, Math.min(SIZE - 0.001, x)); z = Math.max(0, Math.min(SIZE - 0.001, z)); const i = x | 0, j = z | 0, f = x - i, g = z - j, k = j * W + i; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + W] * (1 - f) + A[k + W + 1] * f) * g }
export const height = (x, z) => bil(H, x, z), wetness = (x, z) => bil(WET, x, z), roadDist = (x, z) => bil(ROAD, x, z), ridge = (x, z) => bil(RIDGE, x, z)
export const zoneAt = (x, z) => ZONE[at(x, z)]
export const isBlocked = (x, z) => { const i = Math.floor(x), j = Math.floor(z); return i < 0 || j < 0 || i >= SIZE || j >= SIZE || BLOCK[j * SIZE + i] !== 0 }

const coast = (x, z) => Math.min(x, z, SIZE - x, SIZE - z) + (noise2(x * 0.035 + 9, z * 0.035) - 0.5) * 34 + (noise2(x * 0.12, z * 0.12 + 5) - 0.5) * 8
/** [zone, distance to the nearest border with another zone] */
function cell(x, z) {
  const wx = x + (noise2(x * 0.022 + 50, z * 0.022) - 0.5) * 46 + (noise2(x * 0.08, z * 0.08 + 70) - 0.5) * 10, wz = z + (noise2(x * 0.022, z * 0.022 + 90) - 0.5) * 46 + (noise2(x * 0.08 + 33, z * 0.08) - 0.5) * 10
  let a = 1e9, b = 1e9, n = 1
  for (let i = 1; i < 8; i++) { const d = Math.hypot(wx - CENTRES[i][0], wz - CENTRES[i][1]); if (d < a) { b = a; a = d; n = i } else if (d < b) b = d }
  return [n, (b - a) / 2]
}
/** How open a gate pass is here: 1 in the corridor, 0 away from it. */
const pass = (x, z) => { let k = 0; for (const g of GATES) if (g) { const al = g.dir ? z - g.z : x - g.x, ac = g.dir ? x - g.x : z - g.z; k = Math.max(k, smooth(7.5, 5, Math.abs(ac)) * smooth(30, 24, Math.abs(al))) } return k }
const AMP = [0, 1.3, 1.3, 0.5, 2.4, 1.5, 1.4, 1.3]

// -- sites: where each kind of thing is found -------------------------------------------------------------------------
/** The glade is laid out by hand so the first hour flows; other zones are laid out by a fixed seed. */
const GLADE = { camp: [70, 432], wreck: [58, 440], fib: [84, 422], wood: [86, 444], min: [62, 418], pond: [98, 428], salv: [50, 450], mobA: [80, 402], ore: [104, 404], npc: [58, 392], crop: [46, 408], crit: [72, 380], spec: [96, 384], wood2: [118, 440], fib2: [124, 418], ore2: [120, 380], mobA2: [44, 374], mobB: [98, 362], mobB2: [128, 398], boss: [66, 350], lmA: [40, 424], lmB: [110, 456], lmC: [140, 436], pod1: [100, 470], pod2: [36, 392], pod3: [144, 376], spec2: [140, 410] }
const PLAN = [['npc', 16, 34], ['wood', 14, 30], ['fib', 14, 32], ['ore', 18, 40], ['pond', 16, 40], ['mobA', 24, 46], ['salv', 20, 50], ['spec', 20, 50], ['min', 24, 56], ['crop', 22, 56], ['crit', 24, 60], ['mobB', 34, 70], ['wood2', 34, 80], ['ore2', 36, 80], ['fib2', 36, 80], ['mobA2', 40, 85], ['mobB2', 44, 90], ['boss', 48, 100], ['lmA', 20, 60], ['lmB', 34, 80], ['lmC', 44, 100], ['spec2', 40, 90], ['pod1', 30, 100], ['pod2', 40, 110], ['pod3', 50, 120]]
export const SITES = [null]
export const LANDMARKS = [null, ['l1_bones', 'l1_arch', 'l1_bloom', 'l1_mound'], ['l2_geyser', 'l2_elder', 'l2_ring', 'l2_log'], ['l3_tar', 'l3_skull', 'l3_idol', 'l3_hut'], ['l4_geode', 'l4_cluster', 'l4_arch', 'l4_harp'], ['l5_vent', 'l5_altar', 'l5_spines', 'l5_wave'], ['l6_den', 'l6_beast', 'l6_pylon', 'l6_arch'], ['l7_spire', 'l7_gate', 'l7_statue', 'l7_orrery']]
export const LM_NAME = { l1_bones: 'Giant bones', l1_arch: 'Living arch', l1_bloom: 'Mother bloom', l1_mound: 'Skitterling mound', l2_geyser: 'Spore geyser', l2_elder: 'The Elder Cap', l2_ring: 'Humming ring', l2_log: 'Lantern log', l3_tar: 'Tar spring', l3_skull: 'Drowned colossus', l3_idol: 'Mire idol', l3_hut: 'Stilt house', l4_geode: 'The Great Geode', l4_cluster: 'Crystal choir', l4_arch: 'Singing arch', l4_harp: 'Wind harp', l5_vent: 'The Caldera', l5_altar: 'Forge altar', l5_spines: 'Wyrm spines', l5_wave: 'Frozen lava wave', l6_den: "The Queen's den", l6_beast: 'Beast in the ice', l6_pylon: 'Aurora pylon', l6_arch: 'Ice arch', l7_spire: 'The Spire', l7_gate: 'Temple gate', l7_statue: 'Seated maker', l7_orrery: 'The Orrery' }
const LM_R = { l1_bones: 1.2, l1_arch: 0, l1_bloom: 0.8, l1_mound: 1.5, l2_geyser: 1.3, l2_elder: 1.9, l2_ring: 0.8, l2_log: 1.6, l3_tar: 1.7, l3_skull: 2.2, l3_idol: 0.9, l3_hut: 1.6, l4_geode: 2, l4_cluster: 2.2, l4_arch: 0, l4_harp: 0.7, l5_vent: 3.6, l5_altar: 2, l5_spines: 1.2, l5_wave: 2, l6_den: 2, l6_beast: 2.3, l6_pylon: 0.9, l6_arch: 0, l7_spire: 3.4, l7_gate: 0, l7_statue: 1.2, l7_orrery: 1.3 }

export const nodes = [], mobSpawns = [], npcs = [], landmarks = [], pods = [], camps = [null], decor = new Map(), roads = []
export const START = { x: 65.5, z: 434.5 }
const roomy = (x, z, zn) => { const [n, d] = cell(x, z); return n === zn && d > 12 && coast(x, z) > 34 }

const WIDE = [0, 1, 1.2, 1.2, 1.25, 1.25, 1.75, 1.6]
function layout() {
  // slide each gate along its road until it sits exactly on the border
  for (const g of GATES) if (g) { let bd = 1e9, bo = 0; for (let o = -34; o <= 34; o++) { const [n, d] = cell(g.dir ? g.x : g.x + o, g.dir ? g.z + o : g.z), [m] = cell(g.dir ? g.x : g.x + o + 2, g.dir ? g.z + o + 2 : g.z), [l] = cell(g.dir ? g.x : g.x + o - 2, g.dir ? g.z + o - 2 : g.z); if (new Set([n, m, l]).size === 2 && [g.n, g.n + 1].every((q) => [n, m, l].includes(q)) && d + Math.abs(o) * 0.02 < bd) { bd = d + Math.abs(o) * 0.02; bo = o } } if (g.dir) g.z += bo; else g.x += bo }
  const r = mulberry32(20260)
  SITES[1] = Object.fromEntries(Object.entries(GLADE).map(([k, [x, z]]) => [k, { x, z }]))
  for (let zn = 2; zn < 8; zn++) {
    const g = GATES[zn - 1], c = CENTRES[zn], a = Math.atan2(c[1] - g.z, c[0] - g.x), S = (SITES[zn] = {})
    for (let k = 26; k < 60; k += 2) { S.camp = { x: Math.round(g.x + Math.cos(a) * k), z: Math.round(g.z + Math.sin(a) * k) }; if (roomy(S.camp.x, S.camp.z, zn)) break }
    const used = [S.camp, g, ...(GATES[zn] ? [GATES[zn]] : [])]
    for (const [k, lo, hi] of PLAN) {
      let gap = k.startsWith('pod') ? 14 : 23, best = null
      for (let t = 0; t < 900 && !best; t++) {
        if (t % 120 === 119) gap -= 1.8
        const an = r() * 6.283, d = lo + r() * ((hi - lo) * WIDE[zn] + t * 0.05), x = Math.round(S.camp.x + Math.cos(an) * d), z = Math.round(S.camp.z + Math.sin(an) * d)
        if (roomy(x, z, zn) && used.every((u) => Math.hypot(u.x - x, u.z - z) > gap)) best = { x, z }
      }
      if (!best) throw new Error(`no room for ${k} in zone ${zn}`)
      S[k] = best; used.push(best)
    }
  }
}
function stamp(A, x, z, R) { for (let j = Math.max(0, Math.floor(z - R)); j <= Math.min(SIZE, z + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i <= Math.min(SIZE, x + R); i++) { const d = Math.hypot(i - x, j - z), k = j * W + i; if (d < A[k]) A[k] = d } }
/** Roads join every site in a zone along the shortest tree, with a natural wobble. */
function pave() {
  const r = mulberry32(77)
  for (let zn = 1; zn < 8; zn++) {
    const S = SITES[zn], pts = Object.entries(S).filter(([k]) => !k.startsWith('pod') && k !== 'wreck').map(([, p]) => p)
    if (GATES[zn]) pts.push({ x: GATES[zn].x, z: GATES[zn].z }); if (GATES[zn - 1]) pts.push({ x: GATES[zn - 1].x, z: GATES[zn - 1].z })
    const inn = [S.camp], out = pts.filter((p) => p !== S.camp)
    while (out.length) {
      let bd = 1e9, bi = 0, bf = null
      out.forEach((p, i) => inn.forEach((q) => { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd) { bd = d; bi = i; bf = q } }))
      const p = out.splice(bi, 1)[0]; inn.push(p); lane(bf, p, r)
    }
  }
}
function lane(a, b, r) {
  const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(L * 2), w = Math.min(5, L * 0.12) * (r() < 0.5 ? -1 : 1), nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L, line = []
  const isG = (p) => GATES.some((g) => g && g.x === p.x && g.z === p.z), str = isG(a) || isG(b) ? 0.25 : 1
  for (let i = 0; i <= n; i++) { const t = i / n, o = Math.sin(t * Math.PI) * w * str + Math.sin(t * 9 + a.x) * 0.6 * Math.sin(t * Math.PI); const x = a.x + (b.x - a.x) * t + nx * o, z = a.z + (b.z - a.z) * t + nz * o; stamp(ROAD, x, z, 7); if (i % 4 === 0) line.push([x, z]) }
  roads.push(line)
}
const POOL = [0, 0.86, 0.86, 0.7, 0.88, 0.74, 0.82, 0.86]
function carve() {
  for (const S of SITES) if (S) for (const [k, p] of Object.entries(S)) if (k !== 'pond') stamp(CLEAR, p.x, p.z, 16)
  for (const g of GATES) if (g) stamp(CLEAR, g.x, g.z, 14)
  stamp(CLEAR, SITES[1].camp.x + 2, SITES[1].camp.z + 16, 22) // dry ground under the launch cradle
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, [zn, bd] = cell(i, j), c = coast(i, j), p = pass(i, j); ZONE[k] = zn
    let h = 0.35 + noise2(i * 0.045 + zn * 7, j * 0.045) * AMP[zn] + noise2(i * 0.15, j * 0.15) * 0.35
    if (zn === 4) h = h * 0.4 + Math.round(h * 1.6) * 0.42 // terraces
    let rg = Math.max(smooth(6.5, 3, bd), 0) * (1 - p) * smooth(9, 13, c)
    const near = Math.min(ROAD[k] * 1.6, CLEAR[k]); rg *= smooth(2, 6, ROAD[k])
    for (const g of GATES) if (g) { const al = Math.abs(g.dir ? j - g.z : i - g.x), ac = Math.abs(g.dir ? i - g.x : j - g.z); rg = Math.max(rg, smooth(4.5, 2.5, al) * smooth(5, 6.5, ac) * smooth(24, 19, ac)) }
    // pools: the fishing pond of the zone, and stray ones kept well off roads and sites
    const pd = SITES[zn].pond, d = Math.hypot(i - pd.x, j - pd.z) + (noise2(i * 0.3, j * 0.3) - 0.5) * 3
    let wet = smooth(7.2, 5, d)
    wet = Math.max(wet, smooth(POOL[zn], POOL[zn] + 0.07, noise2(i * 0.07 + zn * 31, j * 0.07 + 11)) * smooth(8, 13, near) * smooth(8, 13, bd))
    wet *= Math.max(smooth(1.6, 3.4, ROAD[k]), d < 6 ? 1 : 0)
    if (p > 0.5) wet = 0
    const sea = smooth(24, 15, c); h = h * (1 - wet) - 1.5 * wet; h = h * (1 - sea) - 2.6 * sea
    h += rg * (4.2 + noise2(i * 0.11, j * 0.11) * 4.5)
    H[k] = h; WET[k] = Math.max(wet, sea); RIDGE[k] = rg
  }
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) { const h = height(i + 0.5, j + 0.5); if (h < WATER + 0.12 || ridge(i + 0.5, j + 0.5) > 0.35) BLOCK[j * SIZE + i] = 1 }
}
const blockDisc = (x, z, r) => { for (let j = Math.floor(z - r); j <= z + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (Math.hypot(i + 0.5 - x, j + 0.5 - z) <= r && i >= 0 && j >= 0 && i < SIZE && j < SIZE) BLOCK[j * SIZE + i] = 1 }
export const FACE = [[0, 0], [0, 0]]
function populate() {
  const r = mulberry32(4242), used = new Set(), key = (x, z) => (z | 0) * SIZE + (x | 0)
  const COUNT = { wood: 9, ore: 7, min: 7, fib: 10, crop: 8, crit: 5, salv: 6, spec: 5, fish: 5 }, SOLID = { wood: 1, ore: 1, min: 1, salv: 1 }
  // camps first
  for (let zn = 1; zn < 8; zn++) {
    const S = SITES[zn], c = S.camp
    const slots = zn === 1 ? { fire: [0, 0], bench: [4, -4], smelter: [8, 0], lab: [5, 5], fab: [10, 5], locker: [-3, -3], beacon: [-5, 2], tent: [-1, 5], cradle: [2, 16] } : { fire: [0, 0], bench: [4, -2], locker: [-3.5, -2], beacon: [0, 5], tent: [-4.5, 3] }
    camps[zn] = { zone: zn, x: c.x + 0.5, z: c.z + 0.5, slots: Object.fromEntries(Object.entries(slots).map(([k, [x, z]]) => [k, { x: c.x + 0.5 + x, z: c.z + 0.5 + z }])) }
    for (const [k, p] of Object.entries(camps[zn].slots)) { const R = k === 'cradle' ? 7 : 3; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const q = key(p.x + i, p.z + j); if (Math.hypot(i, j) <= R) { BLOCK[q] = 0; used.add(q) } } }
    for (const [k, p] of Object.entries(camps[zn].slots)) { if (k === 'cradle') blockDisc(p.x, p.z, 3.9); else if (k !== 'beacon') blockDisc(p.x, p.z, 0.8) }
    npcs.push({ id: 'n' + zn, zone: zn, x: S.npc.x + 0.5, z: S.npc.z + 1.5 }); blockDisc(S.npc.x + 0.5, S.npc.z - 1.5, 1.5); landmarks.push({ id: 'hut' + zn, model: 'hut' + zn, x: S.npc.x + 0.5, z: S.npc.z - 1.5, rot: 0, hut: true })
    for (let j = -4; j < 5; j++) for (let i = -4; i < 5; i++) used.add(key(S.npc.x + i, S.npc.z + j))
  }
  const w = SITES[1].wreck; for (const [m, x, z, rot, R] of [['wreck_hull', w.x - 3, w.z + 5, 0.6, 2.2], ['wreck_wing', w.x + 5, w.z + 13, 1, 1.2], ['wreck_engine', w.x - 9, w.z - 2, 2, 0.9], ['wreck_bits', w.x - 6, w.z - 10, 0.3, 0.7], ['wreck_bits', w.x - 3, w.z + 13, 2.3, 0.7]]) { landmarks.push({ id: m + x, model: m, x: x + 0.5, z: z + 0.5, rot, hut: true }); blockDisc(x + 0.5, z + 0.5, R); for (let j = -4; j < 5; j++) for (let i = -4; i < 5; i++) used.add(key(x + i, z + j)) }
  // landmarks: the first of each zone marks the boss ground
  for (let zn = 1; zn < 8; zn++) LANDMARKS[zn].forEach((m, i) => {
    const p = SITES[zn][['boss', 'lmA', 'lmB', 'lmC'][i]], big = i === 0, x = p.x + 0.5, z = p.z + 0.5 - (big ? 9 : 0)
    landmarks.push({ id: m, model: m, x, z, rot: m.endsWith('arch') || m === 'l7_gate' ? 0 : r() * 0.8 - 0.4, zone: zn, study: true })
    if (LM_R[m]) blockDisc(x, z, LM_R[m]); else for (const s of [-2, 2]) blockDisc(x + s, z, 0.7)
    for (let j = -7; j < 8; j++) for (let k = -7; k < 8; k++) used.add(key(p.x + k, p.z + j - (big ? 4 : 0)))
  })
  for (let zn = 1; zn < 8; zn++) for (const k of ['pod1', 'pod2', 'pod3']) { const p = SITES[zn][k]; pods.push({ id: `${k}_${zn}`, zone: zn, x: p.x + 0.5, z: p.z + 0.5, rot: r() * 6 }); blockDisc(p.x + 0.5, p.z + 0.5, 0.5); for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) used.add(key(p.x + i, p.z + j)) }
  for (let zn = 1; zn < 8; zn++) for (const [k, p] of Object.entries(SITES[zn])) {
    const kind = k === 'pond' ? 'fish' : k.replace('2', '')
    if (kind.startsWith('mob')) { const id = 'm' + zn + kind[3].toLowerCase(), n = kind === 'mobA' ? 5 : 4; for (let i = 0, t = 0; i < n && t < 200; t++) { const x = p.x + (r() - 0.5) * 13, z = p.z + (r() - 0.5) * 13; if (!isBlocked(x, z) && !isBlocked(x + 1, z) && !isBlocked(x - 1, z) && !isBlocked(x, z + 1) && !isBlocked(x, z - 1)) { mobSpawns.push({ id: `${id}_${k}_${i}`, type: id, x, z }); i++ } } for (let j = -4; j < 5; j++) for (let i = -4; i < 5; i++) if (r() < 0.6) used.add(key(p.x + i, p.z + j)); continue }
    if (k === 'boss') { mobSpawns.push({ id: 'b' + zn, type: 'b' + zn, x: p.x + 0.5, z: p.z + 0.5 }); for (let j = -9; j < 10; j++) for (let i = -9; i < 10; i++) if (Math.hypot(i, j) < 9) used.add(key(p.x + i, p.z + j)); continue }
    if (!COUNT[kind]) continue
    for (let i = 0, t = 0; i < COUNT[kind] && t < 900; t++) {
      const a = r() * 6.283, R = 1.5 + r() * (6 + t * 0.006)
      let x = Math.floor(p.x + Math.cos(a) * R) + 0.5, z = Math.floor(p.z + Math.sin(a) * R) + 0.5
      if (kind === 'fish') { if (height(x, z) > WATER - 0.1 || height(x, z) < -1.35 || Math.hypot(x - p.x, z - p.z) > 9) continue; if (nodes.some((n) => Math.hypot(n.x - x, n.z - z) < 2.5)) continue; let shore = false; for (const [dx, dz] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) shore ||= !isBlocked(x + dx, z + dz); if (!shore) continue } else {
        if (isBlocked(x, z) || used.has(key(x, z)) || roadDist(x, z) < 1.3 || nodes.some((n) => Math.hypot(n.x - x, n.z - z) < 1.9)) continue
      }
      nodes.push({ id: `${kind}${zn}_${k}_${i}`, type: kind + zn, x, z, rot: r() * 6.28, scale: 0.92 + r() * 0.2 }); used.add(key(x, z)); if (SOLID[kind]) BLOCK[key(x, z)] = 1; i++
    }
  }
  scatter(r, used, key)
}
function scatter(r, used, key) {
  const put = (m, x, z, s, rot = r() * 6.283) => { if (!decor.has(m)) decor.set(m, []); decor.get(m).push({ x, z, s, rot }) }
  const DENSE = [0, 1, 0.95, 0.9, 0.62, 0.6, 0.6, 0.95]
  for (let j = 1; j < SIZE - 1; j++) for (let i = 1; i < SIZE - 1; i++) {
    const k = key(i, j); const x = i + 0.15 + r() * 0.7, z = j + 0.15 + r() * 0.7, h = height(x, z), zn = zoneAt(x, z)
    if (used.has(k)) { if (!BLOCK[k] && h > WATER + 0.15 && r() < 0.1 && roadDist(x, z) > 1.4) put(`p${zn}_4`, x, z, 0.6 + r() * 0.5); continue }
    if (h < WATER + 0.05) { if (zn === 3 && h > -1 && r() < 0.13) put(r() < 0.5 ? 'p3_1' : 'p3_5', x, z, 0.9 + r() * 0.5); continue }
    const rg = ridge(x, z), rd = roadDist(x, z), clump = noise2(i * 0.09 + 200, j * 0.09), D = DENSE[zn]
    if (rg > 0.3) { if (r() < 0.14) put(`r${zn}_${r() < 0.5 ? 3 : 4}`, x, z, 0.8 + r() * 0.9); else if (r() < 0.16 * D) put(`t${zn}_${'abcde'[(r() * 5) | 0]}`, x, z, 0.75 + r() * 0.4); continue }
    if (rd < 1.5) continue
    const q = r(), tree = (0.016 + smooth(0.42, 0.75, clump) * 0.085) * D * smooth(1.8, 4, rd)
    if (q < tree) { const v = noise2(i * 0.05, j * 0.05 + 300), pick = (v * 5 + r() * 2.2) % 5 | 0; put(`t${zn}_${'abcde'[pick]}`, i + 0.5, j + 0.5, 0.85 + r() * 0.4); BLOCK[k] = 1 }
    else if (q < tree + 0.008) { put(`r${zn}_${r() < 0.75 ? 1 + (r() * 2 | 0) : 3 + (r() * 2 | 0)}`, i + 0.5, j + 0.5, 0.7 + r() * 0.5); BLOCK[k] = 1 }
    else if (q < tree + 0.008 + 0.36 * D) { const c = r(); put(`p${zn}_${c < 0.5 ? 4 : c < 0.6 ? 6 : c < 0.68 ? 8 : 1 + ((noise2(i * 0.12, j * 0.12 + 50) * 8 + r() * 3) % 8 | 0)}`, x, z, 0.7 + r() * 0.6) }
  }
}
/** Close or open a gate pass. */
export function setGate(n, open) { const g = GATES[n]; for (let a = -1; a <= 1; a++) for (let c = -7; c <= 7; c++) { const i = Math.floor(g.x + (g.dir ? c : a)), j = Math.floor(g.z + (g.dir ? a : c)), k = j * SIZE + i; if (!open) { if (!BLOCK[k]) BLOCK[k] = 2 } else if (BLOCK[k] === 2) BLOCK[k] = 0 } }

// -- pathfinding: A* over tiles, eight ways, never cutting corners ---------------------------------------------------------
const gS = new Float32Array(SIZE * SIZE), from = new Int32Array(SIZE * SIZE), mark = new Uint32Array(SIZE * SIZE), shut = new Uint32Array(SIZE * SIZE); let run = 0
/** Path from (x,z) to within `reach` of (tx,tz). Returns [[x,z]...] or null. */
export function findPath(x, z, tx, tz, reach = 0, limit = 262144) {
  const sx = Math.floor(x), sz = Math.floor(z), s = sz * SIZE + sx, heap = [], hv = []; run++
  const push = (n, f) => { let i = heap.length; heap.push(n); hv.push(f); while (i) { const p = (i - 1) >> 1; if (hv[p] <= f) break; heap[i] = heap[p]; hv[i] = hv[p]; i = p } heap[i] = n; hv[i] = f }
  const pop = () => { const n = heap[0], l = heap.pop(), f = hv.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && hv[c + 1] < hv[c]) c++; if (hv[c] >= f) break; heap[i] = heap[c]; hv[i] = hv[c]; i = c } heap[i] = l; hv[i] = f } return n }
  const dist = (i, j) => Math.hypot(i + 0.5 - tx, j + 0.5 - tz)
  gS[s] = 0; from[s] = -1; mark[s] = run; push(s, dist(sx, sz)); let best = s, bd = dist(sx, sz), n = 0
  while (heap.length && n++ < limit) {
    const c = pop(); if (shut[c] === run) continue; shut[c] = run
    const ci = c % SIZE, cj = (c / SIZE) | 0, d = dist(ci, cj); if (d < bd) { bd = d; best = c }
    if (d <= Math.max(reach, 0.71)) { best = c; bd = 0; break }
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
      if (!di && !dj) continue; const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= SIZE || j >= SIZE) continue
      const k = j * SIZE + i; if (BLOCK[k] || shut[k] === run) continue; if (di && dj && (BLOCK[cj * SIZE + i] || BLOCK[j * SIZE + ci])) continue
      const g = gS[c] + (di && dj ? 1.414 : 1); if (mark[k] === run && gS[k] <= g) continue; mark[k] = run; gS[k] = g; from[k] = c; push(k, g + dist(i, j))
    }
  }
  if (bd > 0 && reach > 0) return null
  const out = []; for (let c = best; c !== -1 && c !== s; c = from[c]) out.push([(c % SIZE) + 0.5, ((c / SIZE) | 0) + 0.5]); return out.reverse()
}
/** The spots you pass on the way from a to b: the gates between their zones, then b. */
export function legs(a, b) { const u = zoneAt(a.x, a.z), v = zoneAt(b.x, b.z), out = []; if (u < v) for (let n = u; n < v; n++) out.push(GATES[n]); else for (let n = u - 1; n >= v; n--) out.push(GATES[n]); return [...out.filter((g) => Math.hypot(g.x - a.x, g.z - a.z) > 4), b] }
/** Rough walking distance, going round through the gates. */
export function walkDist(a, b) { let d = 0, p = a; for (const q of legs(a, b)) { d += Math.hypot(q.x - p.x, q.z - p.z); p = q } return d * 1.2 }
let made = false
export function buildWorld() { if (made) return; made = true; layout(); pave(); carve(); populate(); for (let n = 1; n < 7; n++) setGate(n, false) }
export const levelOfNode = (n) => NODES[n.type].level

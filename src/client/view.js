import * as THREE from 'three'
import { spawn, partsOf, shared, sizeOf, has } from './assets.js'
import { terrainChunk, waterChunk, waterLight, CHUNK, LOOK } from './terrain.js'
import { Rig } from './rig.js'
import * as W from '../sim/world.js'
import { MOBS, NODES, GATHER, ITEMS, PARTS } from '../sim/data.js'
import { SEEN, clock } from '../sim/game.js'
const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), QT = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), V2 = new THREE.Vector3(), SC = new THREE.Vector3()
const C = (h) => new THREE.Color(h), CELL = 16

/** Everything in the 3D world. Reads the Game, never changes it. */
export class View {
  constructor(canvas, game) {
    this.game = game; const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); this.quality = 1
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12
    const s = (this.scene = new THREE.Scene()); s.background = shared.uMist.value; s.fog = new THREE.Fog('#000', 1, 2)
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 260); this.zoom = this.zoomT = 8.2; this.yaw = this.yawT = Math.PI / 4; this.pitch = 0.64; this.focus = new THREE.Vector3(game.p.x, 0, game.p.z); this.shake = 0
    this.hemi = new THREE.HemisphereLight('#fff', '#888', 1.5); this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.normalBias = 0.05; this.sun.shadow.bias = -0.0005; this.lamp = new THREE.PointLight('#ffd8a0', 0, 9, 1.6); s.add(this.hemi, this.sun, this.sun.target, this.lamp)
    this.look = { sun: C('#ffe6b8'), sky: C('#bfe8e0'), low: C('#5a6a4a'), shine: 3, fill: 1.4 }
    this.tex = new THREE.DataTexture(new Uint8Array(game.seen), SEEN, SEEN, THREE.RedFormat); this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.needsUpdate = true; shared.uSeen.value = this.tex; shared.uFow.value = 1; shared.uSize.value = W.SIZE; this.shown = new Float32Array(game.seen)
    this.chunks = new Map(); this.pool = new Map(); this.mobs = new Map(); this.crit = new Map(); this.fish = new Map(); this.fx = []; this.index(); this.actors(); this.particles(); this.dirty = true
    this.resize(); View.off?.abort(); View.off = new AbortController(); addEventListener('resize', () => this.resize(), { signal: View.off.signal })
  }
  resize() { const w = innerWidth, h = innerHeight; this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * this.quality); this.renderer.setSize(w, h, false); this.aspect = w / h }

  // -- still things: bucketed by cell, drawn as instances -------------------------------------------------------------------
  index() {
    this.cells = new Map(); const put = (x, z, o) => { const k = ((z / CELL) | 0) * 64 + ((x / CELL) | 0); if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(o) }
    for (const [m, l] of W.decor) { if (!has(m)) { console.error('no model ' + m); continue } for (const d of l) put(d.x, d.z, { m, x: d.x, y: W.height(d.x, d.z) - 0.03, z: d.z, s: d.s, rot: d.rot }) }
    for (const l of W.landmarks) put(l.x, l.z, { m: l.model, x: l.x, y: W.height(l.x, l.z), z: l.z, s: 1, rot: l.rot })
    for (const p of W.pods) put(p.x, p.z, { m: 'pod', pod: p.id, x: p.x, y: W.height(p.x, p.z), z: p.z, s: 1, rot: p.rot })
    for (const n of this.game.nodes) { const K = NODES[n.type].kind; if (K === 'fish') continue; put(n.x, n.z, { m: n.type, node: n, K, x: n.x, y: W.height(n.x, n.z) - 0.02, z: n.z, s: n.scale, rot: n.rot }) }
    for (const g of W.GATES) if (g) put(g.x, g.z, { m: 'gate' + g.n, gate: g.n, x: g.x, y: W.height(g.x, g.z), z: g.z, s: 1.25, rot: g.dir ? 0 : Math.PI / 2 })
    for (const c of W.camps) if (c) for (const [k, p] of Object.entries(c.slots)) put(p.x, p.z, { m: 'st_' + k, slot: k, zone: c.zone, x: p.x, y: W.height(p.x, p.z), z: p.z, s: 1, rot: 0 })
    for (const id of ['cradle', ...Object.keys(PARTS).map((k) => k.slice(3))]) { const p = W.camps[1].slots.cradle; put(p.x, p.z, { m: 'sp_' + id, part: 'sp_' + id, x: p.x, y: W.height(p.x, p.z) + 0.05, z: p.z, s: 1.15, rot: 0.5 }) }
  }
  modelOf(o) {
    const f = this.game.f
    if (o.node) return o.K === 'crit' ? 'sprout' + o.m.slice(-1) : !o.node.back ? o.m : (o.K === 'wood' ? 'stump' : ['ore', 'min', 'salv'].includes(o.K) ? 'spent' : 'sprout') + o.m.slice(-1)
    if (o.pod) return f.pods[o.pod] ? 'pod_x' : 'pod'; if (o.gate) return o.m + (f.gates[o.gate] ? 'o' : '')
    if (o.slot) { if (o.slot === 'cradle') return f.stations.cradle ? null : 'st_site'; if (o.zone > 1) return f.outposts[o.zone] ? o.m : o.slot === 'fire' ? 'st_site' : null; return ['locker', 'beacon', 'tent'].includes(o.slot) || f.stations[o.slot] ? o.m : 'st_site' }
    if (o.part) return this.flying ? null : (o.part === 'sp_cradle' ? f.stations.cradle : f.parts[o.part]) ? o.m : null
    return o.m
  }
  rebuild() {
    const R = this.zoomT * Math.max(1.75, this.aspect * 1.08) + 9, fx = this.focus.x, fz = this.focus.z, by = new Map(); this.bx = fx; this.bz = fz; this.bR = R
    for (let j = Math.max(0, ((fz - R) / CELL) | 0); j <= Math.min(31, (fz + R) / CELL); j++) for (let i = Math.max(0, ((fx - R) / CELL) | 0); i <= Math.min(31, (fx + R) / CELL); i++) for (const o of this.cells.get(j * 64 + i) ?? []) { if (Math.hypot(o.x - fx, o.z - fz) > R + 4) continue; const m = this.modelOf(o); if (!m) continue; if (!by.has(m)) by.set(m, []); by.get(m).push(o) }
    for (const [m, p] of this.pool) if (!by.has(m)) for (const im of p.ims) im.count = 0, im.visible = false
    for (const [m, l] of by) {
      let p = this.pool.get(m)
      if (!p || p.cap < l.length) { if (p) for (const im of p.ims) { im.removeFromParent(); im.dispose() } const cap = Math.ceil(l.length * 1.5) + 4; p = { cap, ims: partsOf(m).map((q) => { const im = new THREE.InstancedMesh(q.geometry, q.material, cap); im.userData.local = q.local; im.castShadow = q.cast && !/^p\d_[468]/.test(m); im.receiveShadow = true; im.frustumCulled = false; this.scene.add(im); return im }) }; this.pool.set(m, p) }
      for (const im of p.ims) { l.forEach((o, i) => { M4.compose(V.set(o.x, o.y, o.z), QT.setFromAxisAngle(UP, o.rot), SC.setScalar(o.s)); im.setMatrixAt(i, M5.multiplyMatrices(M4, im.userData.local)) }); im.count = l.length; im.visible = true; im.instanceMatrix.needsUpdate = true }
    }
    this.dirty = false
  }
  stream() {
    const R = this.zoomT * Math.max(1.75, this.aspect * 1.08) + 6, f = this.focus; let made = 0
    for (let j = Math.max(0, ((f.z - R) / CHUNK) | 0); j <= Math.min(15, (f.z + R) / CHUNK); j++) for (let i = Math.max(0, ((f.x - R) / CHUNK) | 0); i <= Math.min(15, (f.x + R) / CHUNK); i++) { const k = j * 16 + i; if (this.chunks.has(k) || (made > 0 && this.ready)) continue; made++; const g = new THREE.Group(); g.add(terrainChunk(i, j)); const w = waterChunk(i, j); if (w) g.add(w); this.scene.add(g); this.chunks.set(k, g) }
    for (const [k, g] of this.chunks) { const i = k % 16, j = (k / 16) | 0; g.visible = Math.abs((i + 0.5) * CHUNK - f.x) < R + CHUNK && Math.abs((j + 0.5) * CHUNK - f.z) < R + CHUNK; if (Math.abs(i * CHUNK - f.x) > 150 || Math.abs(j * CHUNK - f.z) > 150) { g.traverse((m) => m.geometry?.dispose()); g.removeFromParent(); this.chunks.delete(k) } }
    this.ready = true
  }

  // -- moving things -------------------------------------------------------------------------------------------------------------
  actors() {
    this.suit(); this.mote = new Rig('mote'); this.scene.add(this.mote.root); this.mp = new THREE.Vector3(this.game.p.x + 1, 2, this.game.p.z)
    this.npcs = W.npcs.map((n) => { const r = new Rig(n.id); r.root.position.set(n.x, W.height(n.x, n.z), n.z); r.root.scale.setScalar(1.15); this.scene.add(r.root); return { n, r } })
    this.grave = spawn('deathpod'); this.scene.add(this.grave); this.grave.visible = false
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.85, depthTest: false })); this.ring.visible = false; this.ring.renderOrder = 5; this.scene.add(this.ring)
    this.click = this.ring.clone(); this.click.material = this.ring.material.clone(); this.scene.add(this.click); this.clickT = 9
    this.marks = []; this.line = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5).rotateX(Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: '#8af4ff', transparent: true, toneMapped: false })); this.line.visible = false; this.scene.add(this.line)
  }
  suit() { const g = this.game.p.gear, name = g.body ? ITEMS[g.body].model : 's0'; if (this.hero?.name === name) { this.hero.helm(g.helm ? ITEMS[g.helm].model : null); return } const old = this.hero; this.hero = new Rig(name); this.scene.add(this.hero.root); this.hero.helm(g.helm ? ITEMS[g.helm].model : null); if (old) { this.hero.root.position.copy(old.root.position); this.hero.root.rotation.copy(old.root.rotation); old.dispose() } }
  particles() {
    const n = 260, g = new THREE.BufferGeometry(); this.pp = new Float32Array(n * 3); this.pc = new Float32Array(n * 3); this.ps = Array.from({ length: n }, () => ({ x: (Math.random() - 0.5) * 44, y: Math.random() * 9, z: (Math.random() - 0.5) * 44, a: Math.random() * 6, v: 0.5 + Math.random() })); g.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.pc, 3))
    const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), gr = q.createRadialGradient(16, 16, 2, 16, 16, 15); gr.addColorStop(0, '#fff'); gr.addColorStop(0.45, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32)
    this.dust = new THREE.Points(g, new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); this.dust.frustumCulled = false; this.dust.renderOrder = 4; this.scene.add(this.dust)
  }
  drift(dt) {
    const Z = this.game.zone, k = LOOK[Z].fx, T = performance.now() / 1000, col = { pollen: ['#ffe0a0', '#ffb0d8'], spores: ['#7af0ff', '#c0a0ff'], gnats: ['#d8ff6a', '#f0e8a0'], glint: ['#ffc0e8', '#c0f4ff'], embers: ['#ffb040', '#ff5a1a'], snow: ['#ffffff', '#e0f0ff'], petals: ['#ffe070', '#ffc060'] }[k]; this.pcs ??= {}; const [a, b] = (this.pcs[k] ??= col.map(C)), fade = { pollen: 0.35, glint: 0.4, gnats: 0.5 }[k] ?? 0.85, night = 0.55 + 0.45 * this.night
    this.ps.forEach((p, i) => {
      const f = { snow: [-0.6, -1.7], embers: [0.3, 1.2], petals: [-0.7, -0.7], spores: [0.1, 0.25], pollen: [0.25, 0.05], gnats: [0, 0], glint: [0.1, 0.15] }[k]; p.x += (f[0] + Math.sin(T * 0.7 + p.a) * 0.4) * dt * p.v; p.y += (f[1] + Math.sin(T + p.a * 3) * 0.2) * dt * p.v; p.z += Math.cos(T * 0.6 + p.a) * 0.4 * dt; if (p.y < 0) p.y += 9; if (p.y > 9) p.y -= 9
      let x = p.x - this.focus.x, z = p.z - this.focus.z; x = ((((x + 22) % 44) + 44) % 44) - 22; z = ((((z + 22) % 44) + 44) % 44) - 22; this.pp[i * 3] = this.focus.x + x; this.pp[i * 3 + 1] = this.focus.y + p.y; this.pp[i * 3 + 2] = this.focus.z + z; const c = i % 2 ? a : b, tw = k === 'snow' || k === 'petals' ? 1 : 0.5 + 0.5 * Math.sin(T * 2 + p.a * 5); this.pc[i * 3] = c.r * tw; this.pc[i * 3 + 1] = c.g * tw; this.pc[i * 3 + 2] = c.b * tw
    }); this.dust.material.opacity = fade * Math.max(night, k === 'snow' || k === 'embers' ? 0.9 : 0); this.dust.geometry.attributes.position.needsUpdate = this.dust.geometry.attributes.color.needsUpdate = true
  }
  burst(x, y, z, color, n = 9, power = 2.4) { this.chip ??= new THREE.TetrahedronGeometry(0.09); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(this.chip, (this.cm ??= {})[color] ??= new THREE.MeshBasicMaterial({ color })); m.position.set(x, y, z); const a = Math.random() * 6.3; this.scene.add(m); this.fx.push({ m, t: 0, life: 0.55 + Math.random() * 0.3, v: new THREE.Vector3(Math.cos(a) * power * Math.random(), 1.5 + Math.random() * power, Math.sin(a) * power * Math.random()) }) } }

  frame(dt) {
    const G = this.game, p = G.p, T = performance.now() / 1000, A = G.act; shared.uTime.value = T
    const y = W.height(p.x, p.z); this.focus.lerp(V.set(p.x, y + 0.6, p.z), this.snap ? 1 : Math.min(1, dt * 7)); this.snap = false; if (this.flying) this.focus.y += this.flying.y * 0
    this.zoom += (this.zoomT - this.zoom) * Math.min(1, dt * 8); this.yaw += (this.yawT - this.yaw) * Math.min(1, dt * 9); const z = this.zoom, c = this.cam; Object.assign(c, { left: -z * this.aspect, right: z * this.aspect, top: z, bottom: -z }); const D = 90, sh = this.shake > 0 ? (this.shake -= dt) * 0.8 : 0; c.position.set(this.focus.x + Math.sin(this.yaw) * Math.cos(this.pitch) * D, this.focus.y + Math.sin(this.pitch) * D, this.focus.z + Math.cos(this.yaw) * Math.cos(this.pitch) * D); c.lookAt(this.focus); c.position.x += (Math.random() - 0.5) * sh; c.position.y += (Math.random() - 0.5) * sh; c.updateProjectionMatrix(); c.updateMatrixWorld()
    this.stream(); if (this.dirty || Math.hypot(this.focus.x - this.bx, this.focus.z - this.bz) > 6 || this.bR < this.zoomT * Math.max(1.75, this.aspect * 1.08) + 8) this.rebuild()
    this.fog(dt); this.light(dt)
    // the pilot
    const h = this.hero, R = h.root; R.position.set(p.x, y, p.z); const da = Math.atan2(Math.sin(p.dir - R.rotation.y), Math.cos(p.dir - R.rotation.y)); R.rotation.y += da * Math.min(1, dt * 14)
    let mode = 'idle', tool = p.gear.weapon ?? null
    if (A && !A.go) { mode = { gather: () => GATHER[NODES[A.o.type].kind].anim, fight: () => 'fight', study: () => 'scan', beam: () => 'beam', craft: () => 'craft' }[A.kind]?.() ?? 'idle'; if (A.kind === 'gather') { const s = GATHER[NODES[A.o.type].kind].tool; tool = s ? p.gear[s] ?? null : mode === 'scan' ? 'data' : null } else if (A.kind === 'study') tool = 'data'; else if (A.kind === 'craft') tool = null }
    if (G.foe && !p.moving && mode === 'idle' && G.mobById.get(G.foe)?.aggro) mode = 'fight'
    const bite = G.eating; h.food(bite === null ? null : G.ate, bite); h.hold(tool); h.update(dt, { eat: bite, sip: bite !== null && ITEMS[G.ate].kind === 'serum', moving: p.moving, turn: da, mode, t: A && !A.go ? A.t / G.cycle : 0, gun: !!ITEMS[p.gear.weapon]?.gun }); R.visible = !this.flying
    shared.uHero.value.set(p.x, y + 0.9, p.z).applyMatrix4(c.matrixWorldInverse); this.lamp.position.set(p.x, y + 2.4, p.z)
    // MOTE hovers at your shoulder
    V.set(p.x - Math.sin(p.dir) * 0.7 + Math.cos(p.dir) * 0.95, y + 1.75 + Math.sin(T * 2) * 0.1, p.z - Math.cos(p.dir) * 0.7 - Math.sin(p.dir) * 0.95); this.mp.lerp(V, Math.min(1, dt * 4)); if (this.mp.distanceTo(V) > 12) this.mp.copy(V); this.mote.root.position.copy(this.mp); this.mote.root.rotation.y += Math.atan2(Math.sin(p.dir - this.mote.root.rotation.y), Math.cos(p.dir - this.mote.root.rotation.y)) * Math.min(1, dt * 5); this.mote.update(dt, {}); this.mote.root.visible = !this.flying
    const near = (o, r = this.bR ?? 40) => Math.hypot(o.x - p.x, o.z - p.z) < r && G.isSeen(o.x, o.z)
    for (const q of this.npcs) { q.r.root.visible = near(q.n); if (q.r.root.visible) { const d = Math.hypot(q.n.x - p.x, q.n.z - p.z), want = d < 7 ? Math.atan2(p.x - q.n.x, p.z - q.n.z) : 0; q.r.root.rotation.y += Math.atan2(Math.sin(want - q.r.root.rotation.y), Math.cos(want - q.r.root.rotation.y)) * dt * 4; q.r.update(dt, {}) } }
    for (const m of G.mobs) {
      let q = this.mobs.get(m.id); const show = near(m) && (!m.dead || q?.dying)
      if (!show) { if (q) { q.r.dispose(); this.mobs.delete(m.id) } continue }
      if (!q) { q = { r: new Rig(m.type), x: m.x, z: m.z }; q.r.root.position.set(m.x, W.height(m.x, m.z), m.z); q.r.root.rotation.y = m.dir; this.scene.add(q.r.root); this.mobs.set(m.id, q) }
      const o = q.r.root; o.position.x += (m.x - o.position.x) * Math.min(1, dt * 12); o.position.z += (m.z - o.position.z) * Math.min(1, dt * 12); o.position.y = W.height(o.position.x, o.position.z); o.rotation.y += Math.atan2(Math.sin(m.dir - o.rotation.y), Math.cos(m.dir - o.rotation.y)) * Math.min(1, dt * 8)
      if (q.dying) { q.dying += dt; o.rotation.z = Math.min(1.5, q.dying * 4); o.position.y -= Math.max(0, q.dying - 0.7) * 1.3; if (q.dying > 1.7) { q.r.dispose(); this.mobs.delete(m.id) } } else q.r.update(dt, { moving: m.moving, speed: 0.8, wind: m.wind })
    }
    for (const n of G.nodes) { const K = n.type.slice(0, 4), fishy = K === 'fish'; if (!fishy && K !== 'crit') continue; const map = fishy ? this.fish : this.crit; let q = map.get(n.id); const show = near(n) && !n.back; if (!show) { if (q) { if (fishy) q.removeFromParent(); else q.dispose(); map.delete(n.id) } continue } // three's own dispose() leaves a group in the scene
      const t = T + n.rot * 3
      if (fishy) { if (!q) { q = new THREE.Group(); q.add(spawn('i_fish' + n.type.slice(4)), this.ripple(), this.ripple()); this.scene.add(q); map.set(n.id, q) } q.position.set(n.x, W.WATER, n.z); const j = (t * 0.45) % 1.6, up = j < 0.5 ? Math.sin((j / 0.5) * Math.PI) : -0.6; q.children[0].position.set(Math.cos(t * 0.3) * 0.5 + (j - 0.25) * 1.2, up * 0.9 - 0.3, Math.sin(t * 0.3) * 0.5); q.children[0].rotation.z = 0.9 - j * 3.4; q.children[0].visible = j < 0.5; for (const i of [1, 2]) { const k = (t * 0.6 + i * 0.5) % 1; q.children[i].scale.setScalar(0.3 + k * 1.3); q.children[i].material.opacity = (1 - k) * 0.7 } } else { if (!q) { q = new Rig('c' + n.type.slice(4)); this.scene.add(q.root); map.set(n.id, q) } const hop = Math.floor(t / 1.7), fr = (t / 1.7) % 1, at = (k) => [n.x + Math.sin(k * 12.9 + n.rot) * 0.75, n.z + Math.cos(k * 78.2 + n.rot) * 0.75], [ax, az] = at(hop), [bx, bz] = at(hop + 1), k = Math.min(1, fr * 2.4); q.root.position.set(ax + (bx - ax) * k, W.height(n.x, n.z) + (k < 1 ? Math.sin(k * Math.PI) * 0.22 : 0), az + (bz - az) * k); q.root.rotation.y = Math.atan2(bx - ax, bz - az); q.update(dt, { moving: k < 1 }) } }
    const gr = G.f.grave; this.grave.visible = !!gr; if (gr) this.grave.position.set(gr.x, W.height(gr.x, gr.z), gr.z)
    this.telegraphs(dt); this.drift(dt)
    for (const f of this.fx) { f.t += dt; f.v.y -= 9 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += dt * 9; f.m.scale.setScalar(Math.max(0.01, 1 - f.t / f.life)); if (f.t > f.life) f.m.removeFromParent() } this.fx = this.fx.filter((f) => f.t <= f.life)
    this.clickT += dt; this.click.visible = this.clickT < 0.45; this.click.scale.setScalar(1.3 - this.clickT * 2); this.click.material.opacity = 1 - this.clickT * 2.2; this.line.material.opacity -= dt * 6; this.line.visible = this.line.material.opacity > 0
    if (this.flying) this.launching(dt); this.renderer.render(this.scene, c)
  }
  ripple() { this.rg ??= new THREE.RingGeometry(0.42, 0.5, 20).rotateX(-Math.PI / 2); const m = new THREE.Mesh(this.rg, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); m.position.y = 0.05; m.renderOrder = 2; return m }
  telegraphs() {
    const L = this.game.marks; while (this.marks.length < L.length) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff3a2a', transparent: true, opacity: 0.28, depthTest: false })), b = new THREE.Mesh(a.geometry, new THREE.MeshBasicMaterial({ color: '#ff5a3a', transparent: true, opacity: 0.45, depthTest: false })), r = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd0a0', transparent: true, depthTest: false })); g.add(a, b, r); g.renderOrder = 3; this.scene.add(g); this.marks.push(g) }
    this.marks.forEach((g, i) => { const k = L[i]; g.visible = !!k; if (!k) return; g.position.set(k.x, W.height(k.x, k.z) + 0.08, k.z); g.children[0].scale.setScalar(k.r); g.children[2].scale.setScalar(k.r); g.children[1].scale.setScalar(Math.max(0.01, k.r * Math.min(1, k.t / k.dur))) })
  }
  fog(dt) { const s = this.game.seen, o = this.shown, d = this.tex.image.data; if (!this.game.seenDirty && !this.fading) return; this.fading = false; this.game.seenDirty = false; const k = Math.min(1, dt * 5); for (let i = 0; i < s.length; i++) if (o[i] < s[i]) { o[i] = Math.min(s[i], o[i] + (s[i] - o[i]) * k + 1); d[i] = o[i]; if (o[i] < s[i]) this.fading = true } this.tex.needsUpdate = true }
  light(dt) {
    const L = LOOK[this.game.zone], l = this.look, k = Math.min(1, dt * 1.2), { at: day, night: n } = clock(this.game.time); this.night = n
    l.sun.lerp((L.cs ??= C(L.sun)), k); l.sky.lerp((L.ck ??= C(L.sky)), k); l.low.lerp((L.cl ??= C(L.low)), k); l.shine += (L.shine - l.shine) * k; l.fill += (L.fill - l.fill) * k
    this.sun.color.copy(l.sun).lerp((this.moon ??= C('#8a9cff')), n * 0.8); this.sun.intensity = l.shine * (1 - 0.55 * n); this.hemi.color.copy(l.sky).lerp((this.nsky ??= C('#7a86dc')), n * 0.75); this.hemi.groundColor.copy(l.low); this.hemi.intensity = l.fill * (1 - 0.12 * n); this.lamp.intensity = 14 * n; waterLight(1 - 0.45 * n)
    const f = this.focus, a = 0.6 + day * 0.5, S = this.sun, R = this.zoom * Math.max(1.6, this.aspect * 1.05) + 4, st = (R * 2) / 2048; V2.set(-Math.sin(a) * 0.75, 0.95, Math.cos(a) * 0.6).normalize(); S.target.position.set(Math.round(f.x / st) * st, f.y, Math.round(f.z / st) * st); S.position.copy(S.target.position).addScaledVector(V2, 70); Object.assign(S.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 150 }); S.shadow.camera.updateProjectionMatrix()
  }
  beam(id) { const m = this.game.mobById.get(id), p = this.game.p; if (!m) return; this.line.position.set(p.x, W.height(p.x, p.z) + 1.15, p.z); this.line.lookAt(m.x, W.height(m.x, m.z) + MOBS[m.type].h * 0.6, m.z); this.line.scale.set(1, 1, Math.hypot(m.x - p.x, m.z - p.z)); this.line.material.opacity = 1 }

  // -- lift-off ----------------------------------------------------------------------------------------------------------------------
  launch(done) { const g = new THREE.Group(), c = W.camps[1].slots.cradle; for (const k of Object.keys(PARTS)) g.add(spawn(k)); g.position.set(c.x, W.height(c.x, c.z) + 0.05, c.z); g.scale.setScalar(1.15); g.rotation.y = 0.5; this.scene.add(g); this.flying = { g, t: 0, y: 0, done, y0: g.position.y }; this.dirty = true; this.zoomT = 13 }
  launching(dt) { const f = this.flying; f.t += dt; const u = Math.max(0, f.t - 2.4); f.y = u * u * 1.9; f.g.position.y = f.y0 + f.y; f.g.rotation.y += dt * 0.12 * u; this.shake = f.t < 7 ? 0.35 : 0; for (let i = 0; i < 3; i++) this.burst(f.g.position.x + (Math.random() - 0.5), f.g.position.y + 0.4, f.g.position.z + (Math.random() - 0.5), ['#ffb040', '#ff7a2a', '#fff0b0'][i], 2, 4); if (f.t > 7.5 && f.done) { f.done(); f.done = null } }

  // -- between screen and world ------------------------------------------------------------------------------------------------------------
  project(x, y, z) { V.set(x, y, z).project(this.cam); return [((V.x + 1) / 2) * innerWidth, ((1 - V.y) / 2) * innerHeight] }
  ground(mx, my) { const a = V.set((mx / innerWidth) * 2 - 1, 1 - (my / innerHeight) * 2, -1).unproject(this.cam).clone(), d = this.cam.getWorldDirection(V2); let t = (a.y - 9) / -d.y, x = 0, z = 0; for (let i = 0; i < 260; i++) { x = a.x + d.x * t; z = a.z + d.z * t; if (a.y + d.y * t <= Math.max(W.WATER, W.height(x, z))) break; t += 0.12 } return [x, z] }
  /** What the pointer is on: { kind, id, o, name } or null. */
  pick(mx, my) {
    const G = this.game, f = this.focus, R = this.bR ?? 30, px = innerHeight / (2 * this.zoom); let best = null, bs = 1e9
    const test = (kind, id, o, r, h, bias = 0, x = o.x, z = o.z) => { if (Math.abs(x - f.x) > R || Math.abs(z - f.z) > R || !G.isSeen(x, z)) return; const y = Math.max(W.height(x, z), W.WATER), [ax, ay] = this.project(x, y, z), by = ay - h * Math.cos(this.pitch) * px, cy = Math.max(by, Math.min(ay, my)), d = Math.hypot(mx - ax, my - cy) - r * px; if (d > 3) return; const s = d * 0.6 - ay * 0.02 - bias; if (s < bs) { bs = s; best = { kind, id, o } } }
    for (const m of G.mobs) if (!m.dead) { const M = MOBS[m.type]; test('fight', m.id, m, M.r + 0.1, M.h, 40) }
    for (const n of W.npcs) test('talk', n.id, n, 0.5, 1.3, 40)
    for (const n of G.nodes) if (!n.back) { const K = NODES[n.type].kind; test('gather', n.id, n, K === 'wood' ? 0.55 : K === 'fish' ? 0.75 : 0.55, K === 'wood' ? 2.6 : 0.8, 10) }
    for (const l of W.landmarks) if (l.study && !G.f.studied[l.id]) { const s = sizeOf(l.model); test('study', l.id, l, Math.min(2.4, s[0] * 0.42), Math.min(6, s[1]), 0) }
    for (const p of W.pods) if (!G.f.pods[p.id]) test('pod', p.id, p, 0.55, 0.7, 20); if (G.f.grave) test('grave', 'grave', G.f.grave, 0.5, 1, 30)
    for (const g of W.GATES) if (g && !G.f.gates[g.n]) for (let i = -4; i <= 4; i++) test('gate', g.n, g, 0.8, 2.2, 5, g.x + (g.dir ? i : 0), g.z + (g.dir ? 0 : i))
    for (const c of W.camps) if (c) for (const [k, p] of Object.entries(c.slots)) if (k !== 'tent' && (c.zone === 1 || G.f.outposts[c.zone] || k === 'fire')) test('station', `${c.zone}:${k}`, p, k === 'cradle' ? 3 : 0.95, k === 'cradle' ? 4 : 1.2, 15)
    return best
  }
}

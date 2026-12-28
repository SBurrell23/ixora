import * as THREE from 'three'
import { spawn } from './assets.js'
const PARTS = ['hips', 'torso', 'head', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'midL', 'midR', 'clawL', 'clawR', 'wingL', 'wingR', 'tail']
const E = new THREE.Euler(), Q = new THREE.Quaternion(), ease = (t) => t * t * (3 - 2 * t), seg = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))))
/** Animates a jointed Blender figure by rotating its parts. Joints ease towards a target pose, so moods blend. */
export class Rig {
  constructor(name) {
    this.root = new THREE.Group(); this.name = name; this.body = spawn(name); this.root.add(this.body); this.j = {}; this.rest = {}
    for (const p of PARTS) { const o = this.body.getObjectByName(`${name}_${p}`); if (o) { this.j[p] = o; this.rest[p] = o.position.clone() } }
    const j = this.j; this.kind = j.foreL ? 'human' : j.midL ? 'bug' : j.wingL && !j.legL ? 'fly' : j.torso && j.armL?.parent === j.torso ? 'biped' : 'beast'
    this.phase = Math.random() * 6; this.at = {}; this.held = null; this.walk = 0; this.mats = new Map()
    this.body.traverse((m) => { if (m.isMesh) { if (!this.mats.has(m.material)) this.mats.set(m.material, this.copy(m.material)); m.material = this.mats.get(m.material) } }); this.flash = 0; this.k = new Set()
  }
  copy(m) { const c = m.clone(); c.name = m.name; return c }
  play(name) { this.at[name] = performance.now() / 1000 }
  since(name) { return performance.now() / 1000 - (this.at[name] ?? -99) }
  /** Put an item model in the right hand (null empties it). */
  hold(id) { if (this.heldId === id) return; this.heldId = id; if (this.held) this.held.removeFromParent(); this.held = null; if (!id || !this.j.foreR) return; const o = spawn('i_' + id); o.position.set(0, -0.29, 0.03); o.rotation.set(Math.PI / 2, 0, 0); this.j.foreR.add(o); this.held = o }
  helm(model) { if (this.helmId === model) return; this.helmId = model; this.hat?.removeFromParent(); this.hat = null; const h = this.j.head; h.material.visible = true; if (model) { this.hat = spawn(model); h.add(this.hat) } }
  set(p, x = 0, y = 0, z = 0, k = 1) { const o = this.j[p]; if (!o) return; this.k.add(p); Q.setFromEuler(E.set(x, y, z)); o.quaternion.slerp(Q, k) }
  /** s: { moving, mode, t (0-1 through a work swing), speed } */
  update(dt, s) {
    const j = this.j, k = Math.min(1, dt * 14), T = performance.now() / 1000; this.walk += ((s.moving ? 1 : 0) - this.walk) * Math.min(1, dt * 10); const w = this.walk; this.phase += dt * (s.moving ? (s.speed ?? 1) * 10.5 : 2); const ph = this.phase, sw = Math.sin(ph) * w, idle = Math.sin(T * 1.8 + this.phase * 0) * (1 - w); this.k.clear()
    if (this.flash > 0) { this.flash -= dt; const v = Math.max(0, this.flash * 4); for (const m of this.mats.values()) if (m.emissive) { m.emissive.setRGB(1, 0.25, 0.2); m.emissiveIntensity = v } }
    let hy = 0
    if (this.kind === 'human') {
      hy = -Math.abs(Math.cos(ph)) * 0.05 * w + idle * 0.008; const m = s.mode, t = s.t ?? 0
      this.set('legL', -sw * 0.75, 0, 0, k); this.set('legR', sw * 0.75, 0, 0, k); this.set('shinL', Math.max(0, Math.cos(ph)) * 1.0 * w + 0.03, 0, 0, k); this.set('shinR', Math.max(0, -Math.cos(ph)) * 1.0 * w + 0.03, 0, 0, k)
      let tx = 0.1 * w, ty = sw * 0.12, aL = [sw * 0.6, 0, 0.1], aR = [-sw * 0.6, 0, -0.1], fL = -0.25 - 0.5 * w, fR = -0.25 - 0.5 * w, hx = 0
      if (!s.moving) {
        const up = seg(t, 0.35, 0.72), dn = seg(t, 0.78, 0.92), lift = up - dn
        if (m === 'chop') { ty = 0.5 * lift - 0.25; aR = [-0.9 - 1.0 * lift, 0, -0.35 * lift]; fR = -0.9 * lift - 0.15; aL = [-0.9 - 0.8 * lift, 0, -0.35]; fL = -0.7; tx = 0.12 - 0.12 * lift }
        if (m === 'mine') { aR = [-0.7 - 1.9 * lift, 0, 0.1]; fR = -0.7 * lift - 0.1; aL = [-0.7 - 1.7 * lift, 0, -0.35]; fL = -0.5 - 0.4 * lift; tx = 0.32 - 0.3 * lift; hx = -0.2 }
        if (m === 'pick' || m === 'fix') { hy = -0.3; this.set('legL', -1.25, 0, 0, k); this.set('shinL', 1.6, 0, 0, k); this.set('legR', -0.35, 0, 0, k); this.set('shinR', 1.6, 0, 0, k); const q = Math.sin(T * (m === 'fix' ? 11 : 5)) * 0.2; tx = 0.5; aR = [-1.1 + q, 0, 0.1]; aL = [-1.0 - q, 0, -0.1]; fR = -0.5; fL = -0.5; hx = -0.1 }
        if (m === 'fish') { const cast = seg(t, 0.72, 0.85) * (1 - seg(t, 0.9, 1)); aR = [-0.85 - 0.7 * cast, 0, 0]; fR = -0.35 - 0.4 * cast; aL = [-0.8 - 0.5 * cast, 0, -0.3]; fL = -0.8; tx = -0.08 * cast }
        if (m === 'scan') { aR = [-1.35, 0, 0]; fR = -0.2; hx = -0.1; aL = [-0.4, 0, 0.1]; fL = -0.9 }
        if (m === 'craft') { const q = Math.sin(T * 9); aR = [-1.0 + q * 0.3, 0, 0.15]; fR = -0.7; aL = [-1.0 - q * 0.12, 0, -0.15]; fL = -0.7; tx = 0.22; hx = 0.15 }
        if (m === 'fight') { this.set('legL', -0.35, 0, 0.05, k); this.set('legR', 0.3, 0, -0.05, k); this.set('shinL', 0.4, 0, 0, k); hy = -0.05; const a = this.since('swing'), hit = a < 0.4 ? Math.sin(Math.min(1, a / 0.32) * Math.PI) : 0; if (s.gun) { aR = [-1.5 + hit * 0.25, 0, 0]; fR = -0.05; aL = [-1.25, 0, -0.5]; fL = -0.5 } else { ty = -0.35 + hit * 0.9; aR = [-0.7 - 0.9 * lift - hit * 0.9, 0, -0.35 * lift + hit * 0.3]; fR = -0.95 + hit * 0.8; aL = [-0.6, 0, 0.3]; fL = -1.1 } }
        if (m === 'beam') { aR = [0, 0, -0.5]; aL = [0, 0, 0.5]; hy = 0.15 + Math.sin(T * 5) * 0.05 }
      }
      if (m === 'dead') { this.body.rotation.x = -Math.PI / 2 } else this.body.rotation.x = 0
      this.set('torso', tx + idle * 0.015, ty, 0, k); this.set('head', hx - tx * 0.5, -ty * 0.5, 0, k); this.set('armL', ...aL, k); this.set('armR', ...aR, k); this.set('foreL', fL, 0, 0, k); this.set('foreR', fR, 0, 0, k)
    } else {
      const b = this.since('bite'), lunge = b < 0.45 ? Math.sin((b / 0.45) * Math.PI) : 0, wind = s.wind ? 1 : 0
      if (this.kind === 'beast') { this.set('legL', sw * 0.65, 0, 0, k); this.set('legR', -sw * 0.65, 0, 0, k); this.set('armL', -sw * 0.65, 0, 0, k); this.set('armR', sw * 0.65, 0, 0, k); this.set('head', idle * 0.06 - lunge * 0.5 - wind * 0.35, Math.sin(T * 0.7 + this.name.length) * 0.15 * (1 - w), 0, k); this.set('tail', 0, Math.sin(T * 3) * 0.25, 0, k); hy = Math.abs(Math.sin(ph)) * 0.05 * w; const f = Math.sin(T * 5) * 0.35; this.set('wingL', 0, 0, 0.25 + f, k); this.set('wingR', 0, 0, -0.25 - f, k); this.set('torso', -wind * 0.12, 0, 0, k) }
      if (this.kind === 'bug') { const a = Math.sin(ph) * 0.35 * w, c = Math.cos(ph) * 0.25 * w; this.set('legL', 0, a, Math.max(0, c), k); this.set('midL', 0, -a, Math.max(0, -c), k); this.set('armL', 0, a, Math.max(0, c), k); this.set('legR', 0, a, Math.min(0, c), k); this.set('midR', 0, -a, Math.min(0, -c), k); this.set('armR', 0, a, Math.min(0, c), k); this.set('head', -lunge * 0.4, Math.sin(T * 1.3) * 0.12, 0, k); this.set('clawL', -lunge * 0.8 - wind * 0.7, Math.sin(T * 2) * 0.1, 0, k); this.set('clawR', -lunge * 0.8 - wind * 0.7, -Math.sin(T * 2) * 0.1, 0, k); hy = idle * 0.02 + wind * 0.1 }
      if (this.kind === 'fly') { const f = Math.sin(T * (this.name === 'm3a' ? 40 : this.name[0] === 'm' && this.name[1] !== '7' ? 7 : 11)) * 0.55; this.set('wingL', 0, 0, f, 1); this.set('wingR', 0, 0, -f, 1); hy = Math.sin(T * 2.2 + this.phase) * 0.12; this.set('torso', 0.15 * w - lunge * 0.4, 0, 0, k); this.set('head', idle * 0.05, 0, 0, k) }
      if (this.kind === 'biped') { this.set('legL', -sw * 0.6, 0, 0, k); this.set('legR', sw * 0.6, 0, 0, k); this.set('armL', sw * 0.5 - lunge * 1.6 - wind * 2.6, 0, 0.12, k); this.set('armR', -sw * 0.5 - lunge * 1.6 - wind * 2.6, 0, -0.12, k); this.set('torso', 0.05 + lunge * 0.3 - wind * 0.15, sw * 0.12, idle * 0.02, k); this.set('head', 0, Math.sin(T * 0.6 + this.phase * 0.01) * 0.2 * (1 - w), 0, k); hy = Math.abs(Math.sin(ph)) * 0.04 * w }
      this.body.position.z = lunge * 0.35
    }
    if (j.hips) j.hips.position.y += (this.rest.hips.y + hy - j.hips.position.y) * k
  }
  dispose() { this.root.removeFromParent(); for (const m of this.mats.values()) m.dispose() }
}

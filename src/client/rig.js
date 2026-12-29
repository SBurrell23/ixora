import * as THREE from 'three'
import { spawn } from './assets.js'
const PARTS = ['hips', 'torso', 'head', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'midL', 'midR', 'clawL', 'clawR', 'wingL', 'wingR', 'tail']
const mix = (a, b, t) => a + (b - a) * t, E = new THREE.Euler(), Q = new THREE.Quaternion(), ease = (t) => t * t * (3 - 2 * t), seg = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))))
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
  hold(id) { if (this.heldId === id) return; this.heldId = id; if (this.held) this.held.removeFromParent(); this.held = null; if (!id || !this.j.foreR) return; const o = spawn('i_' + id); o.position.set(0, -0.29, 0.03); o.rotation.set(Math.PI / 2, /^(pick|hatchet|weapon)/.test(id) ? -Math.PI / 2 : 0, 0); /* heads and edges face the way the arm swings */ this.j.foreR.add(o); this.held = o }
  /** What is being eaten, in the left hand: it shrinks with each of two bites and is gone before the hand comes down. */
  food(id, k) {
    if (this.foodId !== id) { this.foodId = id; this.snack?.removeFromParent(); this.snack = null; if (id && this.j.foreL) { const o = spawn('i_' + id); this.snackS = 0.2 / Math.max(0.2, ...new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).toArray()); o.position.set(0, -0.37, 0.05); this.j.foreL.add(o); this.snack = o } }
    if (this.snack) { this.snack.visible = k < 0.74; this.snack.scale.setScalar(this.snackS * (k < 0.36 ? 1 : k < 0.56 ? 0.75 : 0.5)) }
  }
  helm(model) { if (this.helmId === model) return; this.helmId = model; this.hat?.removeFromParent(); this.hat = null; const h = this.j.head; h.material.visible = true; if (model) { this.hat = spawn(model); h.add(this.hat) } }
  set(p, x = 0, y = 0, z = 0, k = 1) { const o = this.j[p]; if (!o) return; this.k.add(p); Q.setFromEuler(E.set(x, y, z)); o.quaternion.slerp(Q, k) }
  /** s: { moving, mode, t (0-1 through a work swing), speed } */
  update(dt, s) {
    const j = this.j, k = Math.min(1, dt * 14), T = performance.now() / 1000; this.walk += ((s.moving ? 1 : 0) - this.walk) * Math.min(1, dt * 10); const w = this.walk; this.phase += dt * (s.moving ? (s.speed ?? 1) * 10.5 : 2); const ph = this.phase, sw = Math.sin(ph) * w, idle = Math.sin(T * 1.8 + this.phase * 0) * (1 - w); this.k.clear()
    if (this.flash > 0) { this.flash -= dt; const v = Math.max(0, this.flash * 4); for (const m of this.mats.values()) if (m.emissive) { m.emissive.setRGB(1, 0.25, 0.2); m.emissiveIntensity = v } }
    let hy = 0
    if (this.kind === 'human') {
      // every pose sets joint targets; the hips then drop just far enough to keep the lower foot on the ground
      const m = s.mode, t = s.t ?? 0, c = Math.cos(ph), i = 1 - w, br = Math.sin(T * 1.7), sway = Math.sin(T * 0.62) * i, turn = Math.max(-1, Math.min(1, s.turn ?? 0)), push = (s.moving ? 1 : 0) - w
      let lL = -0.14 * w - sw * 0.82, lR = -0.14 * w + sw * 0.82, kL = 0.12 + w * (0.2 + 1.25 * Math.max(0, Math.cos(ph + 0.35))), kR = 0.12 + w * (0.2 + 1.25 * Math.max(0, -Math.cos(ph + 0.35))), wide = 0.05 * i, lift0 = Math.abs(sw) * 0.05
      lL -= 0.06 * i - sway * 0.05; lR -= 0.06 * i + sway * 0.05; kL += Math.max(0, -sway) * 0.16; kR += Math.max(0, sway) * 0.16
      let tx = 0.17 * w + push * 0.22 + br * 0.018 * i + 0.03, ty = sw * 0.24, tz = -turn * 0.2 * w - c * 0.05 * w + sway * 0.05, hip = [0.03 * w, -sw * 0.16, c * 0.06 * w - sway * 0.06], hx = -tx * 0.7, hY = -ty * 0.8 + turn * 0.45, hz = -tz * 0.6, slide = sway * 0.035
      let aL = [sw * 0.85 + 0.05 * i, 0, 0.12 + br * 0.02 * i], aR = [-sw * 0.85 + 0.05 * i, 0, -0.12 - br * 0.02 * i], fL = -0.38 * i - w * (1.05 - sw * 0.4) + br * 0.04 * i, fR = -0.38 * i - w * (1.05 + sw * 0.4) - br * 0.04 * i
      if (!s.moving && (!m || m === 'idle')) {
        // standing about: look around, and now and then roll the shoulders or check the wrist screen
        hY += (Math.sin(T * 0.43) * 0.6 + Math.sin(T * 0.97 + 1) * 0.4) * 0.55 * i; hx += Math.sin(T * 0.71) * 0.07 * i; ty += Math.sin(T * 0.43) * 0.1 * i
        const cy = T % 19, a1 = seg(cy, 6, 6.6) - seg(cy, 8.6, 9.3), a2 = seg(cy, 14, 14.7) - seg(cy, 15.6, 16.4)
        if (a1 > 0) { aL = [mix(aL[0], -0.85, a1), 0, mix(aL[2], -0.25, a1)]; fL = mix(fL, -1.5, a1); hx = mix(hx, 0.32, a1); hY = mix(hY, 0.3, a1) }
        if (a2 > 0) { aL = [mix(aL[0], 0.35, a2), 0, mix(aL[2], 0.5, a2)]; aR = [mix(aR[0], 0.35, a2), 0, mix(aR[2], -0.5, a2)]; fL = mix(fL, -1.1, a2); fR = mix(fR, -1.1, a2); tx = mix(tx, -0.14, a2); hx = mix(hx, -0.15, a2) }
      }
      if (!s.moving) {
        const up = seg(t, 0.35, 0.72), dn = seg(t, 0.78, 0.92), lift = up - dn, bump = dn * (1 - seg(t, 0.92, 1)), stance = (a, b) => { lL = -a; lR = b * 0.4; kL = a * 1.5; kR = b; wide = 0.13; hY = hx = hz = 0; tz = 0 }
        if (m === 'chop') { stance(0.3 - lift * 0.1 + bump * 0.12, 0.35 + lift * 0.1); ty = 0.65 * lift - 0.35; hip = [0, ty * 0.35, 0]; aR = [-0.9 - 1.0 * lift, 0, -0.35 * lift]; fR = -0.9 * lift - 0.2; aL = [-0.9 - 0.8 * lift, 0, -0.35]; fL = -0.75; tx = 0.24 - 0.26 * lift + bump * 0.12; tz = -0.1 * lift; hx = -0.1; hY = -ty * 0.8 }
        if (m === 'mine') { stance(0.35 - lift * 0.2 + bump * 0.15, 0.4 - lift * 0.15); aR = [-0.7 - 1.9 * lift, 0, 0.1]; fR = -0.8 * lift - 0.15; aL = [-0.7 - 1.7 * lift, 0, -0.35]; fL = -0.5 - 0.5 * lift; tx = 0.42 - 0.52 * lift + bump * 0.12; hx = -0.25 + 0.2 * lift; ty = 0.12 * lift }
        if (m === 'pick' || m === 'fix') { const q = Math.sin(T * (m === 'fix' ? 11 : 5)) * 0.2; lL = -1.25; kL = 1.6; lR = -0.35; kR = 1.6; wide = 0.1; tx = 0.5 + q * 0.12; ty = q * 0.4; aR = [-1.1 + q, 0, 0.1]; aL = [-1.0 - q, 0, -0.1]; fR = -0.5 - q * 0.8; fL = -0.5 + q * 0.8; hx = -0.1; hY = -ty; hz = tz = 0 }
        if (m === 'fish') { const cast = seg(t, 0.72, 0.85) * (1 - seg(t, 0.9, 1)), q = Math.sin(T * 2.1) * 0.05; stance(0.28 - cast * 0.12, 0.25 + cast * 0.25); aR = [-0.85 - 0.8 * cast + q, 0, 0]; fR = -0.4 - 0.5 * cast; aL = [-0.8 - 0.5 * cast + q, 0, -0.3]; fL = -0.85; tx = 0.12 + q - 0.3 * cast; ty = -0.12 + 0.25 * cast; hx = 0.08 }
        if (m === 'scan') { stance(0.18, 0.2); const q = Math.sin(T * 1.6); aR = [-1.35 + q * 0.08, q * 0.12, 0]; fR = -0.25; aL = [-0.5, 0, 0.12]; fL = -1.1; tx = 0.1; ty = q * 0.16; hx = -0.1; hY = -q * 0.08 }
        if (m === 'craft') { const q = Math.sin(T * 7.5), e = Math.sin(T * 1.3); stance(0.2, 0.22); aR = [-1.0 + q * 0.32, 0, 0.18]; fR = -0.75 - q * 0.3; aL = [-0.95 - q * 0.1, 0, -0.18]; fL = -0.8 + e * 0.15; tx = 0.28 + q * 0.025; ty = -0.08 + e * 0.14; tz = e * 0.05; hx = 0.18; hY = -e * 0.12 }
        if (m === 'fight') { const a = this.since('swing'), hit = a < 0.42 ? Math.sin(Math.min(1, a / 0.34) * Math.PI) : 0, hop = Math.sin(T * 5.5) * 0.04; stance(0.42 + hop + hit * 0.2, 0.55 + hop - hit * 0.2); tx = 0.16 + hit * 0.14; hY = 0; if (s.gun) { aR = [-1.5 + hit * 0.25, 0, 0]; fR = -0.05; aL = [-1.25, 0, -0.5]; fL = -0.5; tx = 0.06 - hit * 0.12 } else { ty = -0.35 - lift * 0.2 + hit * 1.05; hip = [0, ty * 0.3, 0]; aR = [-0.7 - 0.9 * lift - hit * 0.9, 0, -0.35 * lift + hit * 0.3]; fR = -1.0 + hit * 0.85; aL = [-0.6 + hit * 0.4, 0, 0.3]; fL = -1.2; hY = -ty * 0.8 } }
        if (m === 'beam') { aR = [0, 0, -0.5]; aL = [0, 0, 0.5]; lift0 = 0.2 + Math.sin(T * 5) * 0.05 }
      }
      const drop = (l, n) => 0.42 * (1 - Math.cos(l)) + 0.44 * (1 - Math.cos(l + n)); hy = lift0 - Math.min(drop(lL, kL), drop(lR, kR))
      if (m === 'dead') { this.body.rotation.x = -Math.PI / 2 } else this.body.rotation.x = 0
      // a mouthful, over whatever else is going on: the left hand comes up to the mouth, two bites, and down again
      const e = s.eat ?? null, up2 = e === null ? 0 : seg(e, 0, 0.24) - seg(e, 0.78, 1), nod = e === null ? 0 : up2 * Math.sin(Math.max(0, Math.min(1, (e - 0.26) / 0.5)) * Math.PI * 4)
      if (up2 > 0) { aL = [mix(aL[0], -1.35 + nod * 0.05, up2), mix(aL[1], -0.60, up2), mix(aL[2], 0.10, up2)]; fL = mix(fL, -1.85, up2); hx = mix(hx, s.sip ? -0.3 : 0.12 + nod * 0.09, up2); hY = mix(hY, 0.12, up2) }
      const soft = k * 0.6 // hands and head trail the body a little
      this.set('hips', ...hip, k); this.set('legL', lL - hip[0], -hip[1], wide - hip[2], k); this.set('legR', lR - hip[0], -hip[1], -wide - hip[2], k); this.set('shinL', kL, 0, 0, k); this.set('shinR', kR, 0, 0, k)
      this.set('torso', tx - hip[0], ty - hip[1], tz - hip[2], k); this.set('head', hx, hY, hz, soft); this.set('armL', ...aL, k); this.set('armR', ...aR, k); this.set('foreL', fL, 0, -0.07, up2 > 0 ? k : soft); this.set('foreR', fR, 0, 0.07, m === 'fight' ? k : soft)
      if (j.hips) j.hips.position.x += (this.rest.hips.x + slide - j.hips.position.x) * k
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

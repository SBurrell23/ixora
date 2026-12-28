import * as THREE from 'three'
import { SIZE, WATER, height, zoneAt, ridge, roadDist, wetness } from '../sim/world.js'
import { noise2, mulberry32, smooth } from '../sim/rng.js'
import { shared } from './assets.js'
export const CHUNK = 32
const C = (h) => new THREE.Color(h)
/** Ground, path, rock and liquid colours, light and weather of each zone. */
export const LOOK = [null,
  { g: ['#3f8f6a', '#6cb077', '#2c7360'], dirt: '#a5826a', rock: '#7c828a', water: ['#5ad8cc', '#17707e'], sun: '#ffe6b8', sky: '#bfe8e0', low: '#5a6a4a', shine: 3.2, fill: 1.5, fx: 'pollen' },
  { g: ['#5b5090', '#7a68b4', '#463a78'], dirt: '#83729f', rock: '#4c4668', water: ['#62b0ff', '#2c2f9a'], sun: '#ecd8ff', sky: '#c0b4f4', low: '#584478', shine: 2.5, fill: 1.75, fx: 'spores' },
  { g: ['#6d7136', '#8e8f45', '#4d5a2c'], dirt: '#75603f', rock: '#5a5644', water: ['#c4ee4a', '#54781c'], sun: '#f4eaa0', sky: '#d0dc98', low: '#4a4a28', shine: 2.6, fill: 1.35, fx: 'gnats' },
  { g: ['#b57c82', '#cf9c94', '#925f73'], dirt: '#dfb89c', rock: '#7d5267', water: ['#ffaedd', '#9250c8'], sun: '#ffdcc0', sky: '#ffd4e0', low: '#80506a', shine: 3.2, fill: 1.4, fx: 'glint' },
  { g: ['#584a4c', '#6e5a56', '#44383e'], dirt: '#805d4c', rock: '#2f272b', water: ['#ffc24a', '#e8481a'], sun: '#ffd0ae', sky: '#e8b098', low: '#5a2a20', shine: 2.8, fill: 1.35, fx: 'embers', lava: 1 },
  { g: ['#d2e2f0', '#eef5fb', '#aec8de'], dirt: '#a4b0c6', rock: '#6a748e', water: ['#b4ecff', '#4a94cc'], sun: '#f4f4ff', sky: '#d4e8ff', low: '#7a90b8', shine: 2.35, fill: 1.35, fx: 'snow' },
  { g: ['#76994a', '#aeb058', '#567d48'], dirt: '#ddd0ae', rock: '#a89c84', water: ['#7af4ec', '#2c90a4'], sun: '#ffe29a', sky: '#fff0c8', low: '#7a6a3a', shine: 3.4, fill: 1.4, fx: 'petals' },
]
const P = LOOK.map((l) => l && { g: l.g.map(C), dirt: C(l.dirt), rock: C(l.rock), near: C(l.water[0]), deep: C(l.water[1]), sand: C(l.dirt).lerp(C('#efe0b8'), 0.35) })
/** Zone at a point with a ragged edge, so borders look grown rather than cut. */
const zoneSoft = (x, z) => zoneAt(x + (noise2(x * 0.6, z * 0.6) - 0.5) * 6, z + (noise2(x * 0.6 + 40, z * 0.6) - 0.5) * 6)
export function groundColor(x, z, out = new THREE.Color()) {
  const p = P[zoneSoft(x, z)], n = noise2(x * 0.13, z * 0.13), n2 = noise2(x * 0.5 + 40, z * 0.5), h = height(x, z), rd = roadDist(x, z)
  out.copy(p.g[0]).lerp(p.g[1], smooth(0.45, 0.8, n)).lerp(p.g[2], smooth(0.45, 0.15, n) * 0.85).lerp(p.g[1], smooth(0.7, 0.95, n2) * 0.5)
  out.lerp(p.dirt, smooth(1.9, 0.9, rd + (n2 - 0.5) * 0.9) * 0.92)
  out.lerp(p.rock, smooth(0.12, 0.4, ridge(x, z))); if (ridge(x, z) > 0.3) out.multiplyScalar(0.85 + n2 * 0.4)
  out.lerp(p.sand, smooth(0.18, 0, h) * 0.8); return out.lerp(p.deep, smooth(-0.3, -1.1, h) * 0.8)
}
function detail() {
  const s = 256, c = document.createElement('canvas'), r = mulberry32(4); c.width = c.height = s; const g = c.getContext('2d'); g.fillStyle = '#ececec'; g.fillRect(0, 0, s, s)
  for (let i = 0; i < 2200; i++) { const v = 205 + r() * 50, x = r() * s, y = r() * s, q = 1 + r() * 5, tilt = r() * 3; g.fillStyle = `rgba(${v},${v},${v},.5)`; for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { g.beginPath(); g.ellipse(x + ox, y + oy, q, q * 0.6, tilt, 0, 7); g.fill() } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t
}
let mat
export function terrainChunk(cx, cz) {
  mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, map: detail() })
  const S = 0.5, n = CHUNK / S, w = n + 1, X = cx * CHUNK, Z = cz * CHUNK, T = n * n * 6, pos = new Float32Array(T * 3), nor = new Float32Array(T * 3), col = new Float32Array(T * 3), uv = new Float32Array(T * 2), H = new Float32Array(w * w), K = Array(w * w), N = Array(w * w)
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const x = X + i * S, z = Z + j * S, k = j * w + i; H[k] = height(x, z); K[k] = groundColor(x, z); N[k] = new THREE.Vector3(height(x - 0.5, z) - height(x + 0.5, z), 1, height(x, z - 0.5) - height(x, z + 0.5)).normalize() }
  let v = 0
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = j * w + i, q = (i + j) % 2 ? [a, a + w, a + 1, a + 1, a + w, a + w + 1] : [a, a + w, a + w + 1, a, a + w + 1, a + 1], steep = N[a].y < 0.82
    for (let t = 0; t < 6; t++) { const k = q[t], x = X + (k % w) * S, z = Z + Math.floor(k / w) * S, f = 1 + (t < 3 ? 1 : -1) * ((i * 7 + j * 13) % 5) * (steep ? 0.035 : 0.009); pos.set([x, H[k], z], v * 3); nor.set([N[k].x, N[k].y, N[k].z], v * 3); col.set([K[k].r * f, K[k].g * f, K[k].b * f], v * 3); uv.set([x / 5, z / 5], v * 2); v++ }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = H.some((h) => h > 3.5); return m
}
let wat
export function waterChunk(cx, cz) {
  const X = cx * CHUNK, Z = cz * CHUNK, g = new THREE.PlaneGeometry(CHUNK, CHUNK, CHUNK, CHUNK).rotateX(-Math.PI / 2).translate(X + CHUNK / 2, WATER, Z + CHUNK / 2), p = g.attributes.position, n = p.count, dep = new Float32Array(n), near = new Float32Array(n * 3), deep = new Float32Array(n * 3), lava = new Float32Array(n); let wet = false
  for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i), zn = zoneAt(x, z), sea = smooth(-1.7, -2.4, height(x, z)); dep[i] = WATER - height(x, z); if (dep[i] > -0.2) wet = true; const a = P[zn].near.clone(), b = P[zn].deep.clone().lerp(C('#173a6a'), sea * (zn === 5 ? 0 : 1)); near.set([a.r, a.g, a.b], i * 3); deep.set([b.r, b.g, b.b], i * 3); lava[i] = LOOK[zn].lava ? 1 : 0 }
  if (!wet) { g.dispose(); return null }
  g.setAttribute('depth', new THREE.BufferAttribute(dep, 1)); g.setAttribute('near', new THREE.BufferAttribute(near, 3)); g.setAttribute('deep', new THREE.BufferAttribute(deep, 3)); g.setAttribute('lava', new THREE.BufferAttribute(lava, 1))
  wat ??= new THREE.ShaderMaterial({
    transparent: true, fog: true, depthWrite: false, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { light: { value: 1 } }]),
    vertexShader: `uniform float uTime; attribute float depth, lava; attribute vec3 near, deep; varying float vD, vL; varying vec3 vN, vP, vW;
      #include <fog_pars_vertex>
      void main(){ vec3 q=position; vD=depth; vL=lava; vN=near; vP=deep; q.y+=(sin(q.x*1.3+uTime*1.1)+cos(q.z*1.6+uTime*.9))*.03; vW=q; vec4 mvPosition=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float light; varying float vD, vL; varying vec3 vN, vP, vW;
      #include <common>
      #include <fog_pars_fragment>
      void main(){ if(vD<-.12) discard; float a=sin(vW.x*1.1+uTime*.5+sin(vW.z*.9+uTime*.3)*1.4), b=cos(vW.z*1.3-uTime*.4+sin(vW.x*.7)*1.2), f=floor((a*b*.5+.5)*4.)/4.;
        vec3 c=mix(vN,vP,smoothstep(0.,1.2,vD)); c=mix(c, c*1.25+.04, smoothstep(.6,.76,f)*.6);
        float w=vD*9.+sin(vW.x*2.+uTime*.6)*.35+cos(vW.z*2.3-uTime*.5)*.35-uTime*.7, foam=smoothstep(.14,.0,vD)+smoothstep(.75,.95,sin(w))*smoothstep(.45,.05,vD)*.6;
        c=mix(c, mix(vec3(.9,.98,.96), vec3(1.,.95,.6), vL), clamp(foam,0.,.8)); c*=mix(light, 1.15, vL);
        gl_FragColor=vec4(c, mix(mix(.62,.95,smoothstep(0.,.9,vD)),1.,vL));
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
  const m = new THREE.Mesh(g, wat); m.renderOrder = 1; m.frustumCulled = false; return m
}
export const waterLight = (v) => { if (wat) wat.uniforms.light.value = v }

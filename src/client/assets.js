import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export const models = new Map()
export let packs = {}
/** Values every shader in the world shares: fog of war, wind, and the see-through circle around the player. */
export const shared = {
  uSeen: { value: null }, uFow: { value: 0 }, uSize: { value: 1 }, uTime: { value: 0 }, uMist: { value: new THREE.Color('#141026') }, uMist2: { value: new THREE.Color('#2b2350') },
  uHero: { value: new THREE.Vector3(0, 0, -1e5) }, uHole: { value: 1.9 }, uNight: { value: 0 },
}

// Every fogged material draws unexplored land as drifting dark mist. The world position is rebuilt from view space.
THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
  varying vec3 vFowV; varying vec3 vFowW;
#endif`
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG
  vFowV = mvPosition.xyz; vFowW = (vec4(mvPosition.xyz - viewMatrix[3].xyz, 0.0) * viewMatrix).xyz;
#endif`
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
  varying vec3 vFowV; varying vec3 vFowW;
  uniform sampler2D uSeen; uniform float uFow, uSize, uTime, uHole; uniform vec3 uMist, uMist2, uHero;
  float fowN(vec2 p){ return sin(p.x*.31+uTime*.23+sin(p.y*.27-uTime*.17)*1.7)*sin(p.y*.37-uTime*.19+sin(p.x*.21)*1.3)*.5+.5; }
#endif`
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  #ifdef HIDES
    { vec2 dd = (vFowV.xy - uHero.xy - vec2(0.0,.35)); float in_ = 1.0 - smoothstep(uHole*.55, uHole, length(dd*vec2(1.0,.8)));
      if (vFowV.z > uHero.z + 1.1 && in_ > 0.0) { vec2 px = floor(gl_FragCoord.xy*.5); float d = fract(52.9829189*fract(dot(px, vec2(.06711056,.00583715)))); if (d < in_*.86) discard; } }
  #endif
  if (uFow > .5) { float s = texture2D(uSeen, vFowW.xz / uSize).r; float n = fowN(vFowW.xz); s = smoothstep(.12, .85, s + (n-.5)*.22);
    gl_FragColor.rgb = mix(mix(uMist, uMist2, n*n), gl_FragColor.rgb, s); }
#endif`
const hook = (s) => { for (const k in shared) if (k !== 'uNight') s.uniforms[k] = shared[k] }
THREE.Material.prototype.onBeforeCompile = hook

/** Bend foliage in the wind: the further from its base, the more it moves. */
function sway(mat) {
  mat.defines = { ...(mat.defines ?? {}), HIDES: 1 }
  mat.onBeforeCompile = (s) => {
    hook(s)
    s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 wp = instanceMatrix[3].xyz;
      #else
        vec3 wp = modelMatrix[3].xyz;
      #endif
      float bend = max(position.y, 0.0); bend = bend < .6 ? bend * .2 : .12 + (bend - .6) * .016;
      transformed.x += sin(uTime * 1.6 + wp.x * .6 + wp.z * .4) * bend * .5;
      transformed.z += cos(uTime * 1.25 + wp.z * .7) * bend * .4;`)
  }
  mat.customProgramCacheKey = () => 'sway'
}
const lume = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); lume.name = 'lume'
const M = {
  vcol: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true, side: THREE.DoubleSide }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.25, flatShading: true, side: THREE.DoubleSide }),
  gem: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.05, flatShading: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.0 }),
  lume,
}
const G = Object.fromEntries(Object.entries(M).map(([k, m]) => { const c = m.clone(); c.name = 'g_' + k; sway(c); return [k, c] }))
const H = Object.fromEntries(Object.entries(M).map(([k, m]) => { const c = m.clone(); c.name = 'h_' + k; c.defines = { ...(c.defines ?? {}), HIDES: 1 }; c.customProgramCacheKey = () => 'hides'; return [k, c] }))
const isFlora = (n) => /^(t\d_|p\d_|wood\d$|fib\d|crop\d|sprout\d|spec\d)/.test(n), isTall = (n) => /^(l\d_|r\d_|gate|st_|wreck|sp_)/.test(n)

export async function loadAssets(progress = () => {}) {
  const base = `${import.meta.env.BASE_URL}models/`, loader = new GLTFLoader()
  const names = await (await fetch(base + 'packs.json')).json(); let done = 0
  const cats = await Promise.all(names.map(async (n) => (await fetch(`${base}${n}.json`)).json()))
  names.forEach((n, i) => (packs[n] = cats[i]))
  await Promise.all(names.map(async (n) => {
    const g = await loader.loadAsync(`${base}${n}.glb`)
    for (const o of [...g.scene.children]) {
      o.position.set(0, 0, 0); const set = isFlora(o.name) ? G : isTall(o.name) ? H : M
      o.traverse((m) => { if (!m.isMesh) return; m.material = set[m.material.name] ?? set.vcol; m.castShadow = !m.material.name.endsWith('lume'); m.receiveShadow = true })
      models.set(o.name, o)
    }
    progress(++done / names.length)
  }))
}
export const sizeOf = (name) => { for (const p of Object.values(packs)) if (p[name]) return p[name].size; return [1, 1, 1] }
export const has = (n) => models.has(n)
export function spawn(name) {
  const m = models.get(name)
  if (!m) { console.error('Missing model: ' + name); return new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), M.vcol) }
  return m.clone()
}
/** Flat list of a model's meshes with their transforms, for instancing. */
const parts = new Map()
export function partsOf(name) {
  if (parts.has(name)) return parts.get(name)
  const src = models.get(name), out = []
  if (!src) console.error('Missing model: ' + name)
  else { src.updateMatrixWorld(true); const inv = src.matrixWorld.clone().invert(); src.traverse((c) => { if (c.isMesh) out.push({ geometry: c.geometry, material: c.material, local: inv.clone().multiply(c.matrixWorld), cast: c.castShadow }) }) }
  parts.set(name, out); return out
}

/** Render models to small pictures for the interface. */
const TILT = [[/^i_(hatchet|pick|sickle|rod)/, [0, 0.7, -0.7]], [/^i_(weapon|gun)/, [0, 0.7, -0.75]], [/^([shn]\d|mote)/, [0, -0.45, 0]]]
export function renderIcons(names, size = 80) {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(size, size)
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40)
  const sun = new THREE.DirectionalLight('#fff', 2.8); sun.position.set(-2, 4, 3); scene.add(new THREE.HemisphereLight('#fdf6ff', '#7a7a90', 2.3), sun)
  const out = {}
  for (const [key, name] of names) {
    const o = spawn(name), g = new THREE.Group(); o.rotation.set(...(TILT.find(([re]) => re.test(name))?.[1] ?? [0.15, -0.5, 0])); g.add(o); scene.add(g)
    const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), half = Math.max(s.x, s.y, 0.05) * 0.56
    Object.assign(cam, { left: -half, right: half, top: half, bottom: -half }); cam.updateProjectionMatrix(); cam.position.copy(c).add(new THREE.Vector3(0, 4, 12)); cam.lookAt(c)
    r.render(scene, cam); out[key] = r.domElement.toDataURL(); scene.remove(g)
  }
  r.dispose(); r.forceContextLoss(); return out
}

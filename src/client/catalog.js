// Browse every model: catalog.html?p=flora1  (open it from the dev server)
import * as THREE from 'three'
import { loadAssets, packs, spawn } from './assets.js'
await loadAssets()
const want = new URLSearchParams(location.search).get('p') ?? Object.keys(packs)[0], re = new RegExp(new URLSearchParams(location.search).get('m') ?? '.')
document.querySelector('nav').innerHTML = Object.keys(packs).map((p) => `<a href="?p=${p}">${p} (${Object.keys(packs[p]).length})</a>`).join('') + `<b>${Object.values(packs).reduce((a, p) => a + Object.keys(p).length, 0)} models</b>`
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(innerWidth, innerHeight); r.setPixelRatio(devicePixelRatio); document.body.append(r.domElement); r.autoClear = false; r.setScissorTest(true)
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1
const names = Object.keys(packs[want]).filter((n) => re.test(n)), cols = Math.ceil(Math.sqrt(names.length * innerWidth / innerHeight)), rows = Math.ceil(names.length / cols), w = innerWidth / cols, h = (innerHeight - 34) / rows
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200), sun = new THREE.DirectionalLight('#ffe8c4', 3.2); sun.position.set(-3, 5, 2.5); scene.add(new THREE.HemisphereLight('#cfe2ff', '#75683f', 1.5), sun)
names.forEach((n, i) => {
  const o = spawn(n); scene.add(o); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), k = Math.max(s.y * 0.95, s.x * 0.8, s.z * 0.8, 0.1) * 0.62, a = w / h
  Object.assign(cam, { left: -k * Math.max(1, a), right: k * Math.max(1, a), top: k * Math.max(1, 1 / a), bottom: -k * Math.max(1, 1 / a) }); cam.updateProjectionMatrix(); cam.position.copy(c).add(new THREE.Vector3(22, 26, 30)); cam.lookAt(c)
  const x = (i % cols) * w, y = 34 + Math.floor(i / cols) * h; r.setViewport(x, innerHeight - y - h, w, h); r.setScissor(x, innerHeight - y - h, w, h); r.setClearColor(i % 2 ? '#4b5a58' : '#53635f'); r.clear(); r.render(scene, cam); scene.remove(o)
  const l = document.createElement('div'); l.className = 'l'; l.textContent = n; l.style.left = x + w / 2 + 'px'; l.style.top = y + h - 15 + 'px'; document.body.append(l)
})
window.ready = true

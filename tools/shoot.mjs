// Headless screenshots: node tools/shoot.mjs <script.mjs> [args]  (dev server must be running)
import puppeteer from 'puppeteer-core'
import { mkdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const exe = process.env.BROWSER_EXE ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
mkdirSync('shots', { recursive: true })
const b = await puppeteer.launch({ executablePath: exe, headless: true, protocolTimeout: 3_000_000, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'], defaultViewport: { width: 1440, height: 860 } })
try {
  const page = await b.newPage(), seen = new Set()
  const say = (t) => { if (!seen.has(t)) { seen.add(t); console.log(t) } }
  page.on('pageerror', (e) => say('PAGE ERROR ' + e.message + (e.stack ?? '').split('\n').slice(0, 4).join(' | '))); page.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && !m.text().includes('404')) say('CONSOLE ' + m.text().slice(0, 600)) })
  await (await import(pathToFileURL(resolve(process.argv[2])))).default(page, async (n, opt = {}) => { await page.screenshot({ path: `shots/${n}.jpg`, type: 'jpeg', quality: 86, ...opt }); console.log('saved', n) }, process.argv.slice(3))
} finally { await b.close() }

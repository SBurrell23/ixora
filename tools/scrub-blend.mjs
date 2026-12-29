// Blender writes the builder's home folder into every .blend. This swaps the user name in it for x's of the same length.
//   node tools/scrub-blend.mjs [files]     default: every art/*.blend
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { zstdCompressSync, zstdDecompressSync } from 'node:zlib'
const SEEK = 0x8f92eab1, SKIP = 0x184d2a5e
const HOME = /((?:[A-Za-z]:[\\/]Users|\/home|\/Users)[\\/])([^\\/\0]+)/g

export function scrub(file) {
  const d = readFileSync(file), end = d.length
  if (d.readUInt32LE(end - 4) !== SEEK) throw new Error(`${file}: not a seekable zstd .blend`)
  const n = d.readUInt32LE(end - 9), size = d[end - 5] & 128 ? 12 : 8, table = end - 9 - n * size
  const sizes = [], parts = []
  for (let i = 0, at = 0; i < n; i++) {
    const len = d.readUInt32LE(table + i * size)
    parts.push(zstdDecompressSync(d.subarray(at, at + len))); sizes.push(parts[i].length); at += len
  }
  // joined first, so a path lying across two frames is still found
  const was = Buffer.concat(parts).toString('latin1'), now = was.replace(HOME, (_, a, b) => a + 'x'.repeat(b.length))
  if (now === was) return false
  const raw = Buffer.from(now, 'latin1'), out = [], foot = Buffer.alloc(8 + n * 8 + 9)
  foot.writeUInt32LE(SKIP, 0); foot.writeUInt32LE(n * 8 + 9, 4)
  for (let i = 0, at = 0; i < n; at += sizes[i++]) {
    out.push(zstdCompressSync(raw.subarray(at, at + sizes[i])))
    foot.writeUInt32LE(out[i].length, 8 + i * 8); foot.writeUInt32LE(sizes[i], 12 + i * 8)
  }
  foot.writeUInt32LE(n, 8 + n * 8); foot.writeUInt32LE(SEEK, 13 + n * 8)
  writeFileSync(file, Buffer.concat([...out, foot])); return true
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const art = resolve(import.meta.dirname, '../art')
  const files = process.argv.length > 2 ? process.argv.slice(2) : readdirSync(art).filter((f) => f.endsWith('.blend')).map((f) => join(art, f))
  for (const f of files) console.log(f, scrub(f) ? 'scrubbed' : 'clean')
}

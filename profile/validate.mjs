import { DOMParser } from '@xmldom/xmldom'
import { readFile, readdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { generate } from './render.mjs'
import { loadData } from './lib/data.mjs'
import { config } from './lib/utils.mjs'

export function validateSvg(path, svg) {
  const xml = new DOMParser({
    onError: (level, msg) => {
      throw Error(`${path} ${level} ${msg}`)
    },
  }).parseFromString(svg, 'image/svg+xml')
  const root = xml.documentElement
  assert.equal(root.tagName, 'svg')
  assert.equal(root.namespaceURI, 'http://www.w3.org/2000/svg')
  const w = Number(root.getAttribute('width')),
    h = Number(root.getAttribute('height'))
  assert(w > 0 && h > 0 && root.getAttribute('viewBox') === `0 0 ${w} ${h}`, path)
  assert(root.getElementsByTagName('title')[0]?.textContent.trim())
  // The header may carry the locally bundled, transparent studio logo.
  const images = Array.from(root.getElementsByTagName('image'))
  assert.equal(images.length, path.endsWith('/header.svg') && config.identity.logo ? 1 : 0)
  for (const image of images) {
    const href = image.getAttribute('href')
    assert(/^data:image\/png;base64,[A-Za-z\d+/=]+$/.test(href))
    const bytes = Buffer.from(href.split(',')[1], 'base64')
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  }
  assert(
    !/<(?:script|foreignObject|iframe|animate\w*|a)\b|:hover|@import|<!DOCTYPE|\son\w+=|\b(?:href|src)=(?!"data:image\/png;base64,)/i.test(
      svg,
    ),
  )
  assert(!/\b(?:NaN|undefined|Infinity)\b/.test(svg))
  for (const [, ref] of svg.matchAll(/url\(([^)]+)\)/g)) {
    if (ref.startsWith('#')) assert(xml.getElementById(ref.slice(1)), ref)
    else assert(/^data:font\/woff2;base64,[A-Za-z\d+/=]+$/.test(ref), path)
  }
  const font = Buffer.from(svg.match(/data:font\/woff2;base64,([^)]+)/)[1], 'base64')
  assert.equal(font.toString('ascii', 0, 4), 'wOF2')
  assert.equal(font.readUInt32BE(8), font.length)
  if (config.motion.enabled) assert(svg.includes('prefers-reduced-motion'))
  const size = Buffer.byteLength(svg)
  assert(size <= (path.endsWith('/header.svg') ? 500000 : 150000), path + ' ' + size + ' bytes')
  return size
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = await generate(loadData())
  const readme = await readFile('README.md', 'utf8')
  assert.equal(readme.trim(), files.get('README.md').trim(), 'Run npm run render')
  const refs = new Set([...readme.matchAll(/(?:src|srcset)="([^"]+)"/g)].map((m) => m[1]))
  assert.equal(refs.size, files.size - 1)
  assert.equal([...readme.matchAll(/ alt="[^"]+"/g)].length * 2, refs.size)
  let n = 0
  for (const theme of ['dark', 'light']) {
    const folder = 'profile/cards/' + theme
    for (const file of await readdir(folder)) {
      if (!file.endsWith('.svg')) continue
      const path = folder + '/' + file,
        svg = await readFile(path, 'utf8')
      if (files.has(path)) {
        assert(refs.delete(path), path)
        assert(svg.trim() === files.get(path).trim(), path + ' is stale')
      } else console.warn('Unused SVG', path)
      console.log(`${path}: ${validateSvg(path, svg)} bytes`)
      n++
    }
  }
  assert.equal(refs.size, 0, 'README files missing')
  console.log(`Validated ${n} SVG files and README.`)
}

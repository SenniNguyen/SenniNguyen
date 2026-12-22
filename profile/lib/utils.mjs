import { readFileSync } from 'node:fs'
export const json = (path) => JSON.parse(readFileSync(path, 'utf8'))
export const config = json('profile/config.json')
export const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
export const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const rng = (seed) => () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
export function lines(str, width, count = 2) {
  const result = []
  while (str.length > width && result.length < count - 1) {
    const at = str.lastIndexOf(' ', width)
    const len = at > 0 ? at : width
    result.push(str.slice(0, len))
    str = str.slice(len).trim()
  }
  return result.concat(str.length > width ? str.slice(0, width - 1) + '…' : str)
}

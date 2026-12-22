import { readFileSync } from 'node:fs'
import subsetFont from 'subset-font'
import { css, fx } from './animations.mjs'
import { config, escape } from './utils.mjs'
const font = readFileSync('profile/assets/fonts/JetBrainsMono-Medium.ttf')
const cache = new Map()
export const rect = (x, y, w, h, fill, r = 0, attrs = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${r ? ` rx="${r}"` : ''}${attrs}/>`
export const path = (d, c, attrs = '') => `<path fill="${c}" d="${d}"${attrs}/>`
export const stroke = (d, c, w = 2, attrs = '') =>
  path(d, 'none', ` stroke="${c}" stroke-width="${w}"${attrs}`)
export const move = (x, y, body, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
export const fade = (opacity, body) => `<g opacity="${opacity}">${body}</g>`
export const gradient = (id, colors, vertical = false) =>
  `<linearGradient id="${id}"${vertical ? ' x2="0" y2="1"' : ''}>${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
export function canvas(theme, index) {
  const t = config.themes[theme],
    light = theme === 'light'
  let glyphs = ''
  function text(x, y, str, size, color = t.text, anchor = 'start', attrs = '', limit = Infinity) {
    glyphs += str
    const px = Math.min(size, Math.floor(limit / (0.61 * String(str).length)))
    return `<text x="${x}" y="${y}" font-size="${px}" fill="${color}" text-anchor="${anchor}"${attrs}>${escape(str)}</text>`
  }
  function heading(id, w = 1280) {
    const [number, title, sub] = config.headings[id],
      half = w === 630,
      x = half ? 32 : 44
    return (
      text(x, 56, number + ' /', half ? 24 : 27, t.bright) +
      text(x + (half ? 76 : 88), 56, title, half ? 29 : 34, t.text, 'start', ' font-weight="bold"') +
      (half ? text(x, 91, sub, 23, t.muted) : text(w - 44, 55, sub, 24, t.muted, 'end'))
    )
  }
  function sweep(w, h) {
    return (
      `<defs><linearGradient id="beam"><stop stop-color="${t.bright}" stop-opacity="0"/><stop offset=".66" stop-color="${t.silver}" stop-opacity=".35"/><stop offset="1" stop-color="${t.primary}" stop-opacity="0"/></linearGradient></defs>` +
      `<g opacity="0"${fx('sweep', 0)}>${path('M50 0h135l-75 ' + h + 'H-25Z', 'url(#beam)')}</g>`
    )
  }
  async function svg(w, h, body, alt, sample = false, background = t.card) {
    if (sample) body += text(w - 20, h - 10, 'Sample data', 15, t.bright, 'end')
    const chars = [...new Set(glyphs)].sort().join('')
    if (!cache.has(chars))
      cache.set(chars, (await subsetFont(font, chars, { targetFormat: 'woff2' })).toString('base64'))
    body += sweep(w, h)
    const frame =
      rect(1, 1, w - 2, h - 2, background, 16) +
      body +
      rect(1, 1, w - 2, h - 2, 'none', 16, ` stroke="${t.border}" stroke-width="2"`)
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${escape(alt)}</title><defs><clipPath id="frame">${rect(0, 0, w, h, 'white', 16)}</clipPath></defs><style>@font-face{font-family:JB;src:url(data:font/woff2;base64,${cache.get(chars)}) format("woff2")}text{font-family:JB,monospace;font-variant-ligatures:none;white-space:pre}${css(body, index)}</style><g clip-path="url(#frame)">${frame}</g></svg>\n`
  }
  return { t, light, text, heading, svg }
}

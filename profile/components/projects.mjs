import { lines } from '../lib/utils.mjs'
import { sprite } from '../lib/icons.mjs'
import { move, rect, stroke } from '../lib/svg.mjs'
import { group, fx } from '../lib/animations.mjs'
export function project({ t, text }, { repo: r, options: o, sample }) {
  const title = r.name,
    desc = o.description || r.description || ''
  const tags = [...new Set([r.primary, ...(o.tags || r.topics)].filter(Boolean))].slice(0, 3)
  let body =
    move(31, 28, sprite(o.icon || 'cube', t)) +
    group(text(124, 74, title, 29, t.text, 'start', ' font-weight="bold"', 417), 'reveal', 0.6) +
    stroke('M560 69l29-29m-24 0h24v24', t.bright, 4) +
    stroke('M30 1H600', t.primary, 2, ' stroke-dasharray="570"' + fx('draw', 0.2, '--len:570'))
  lines(desc, 40).forEach((line, i) => (body += text(32, 138 + i * 31, line, 23, t.muted)))
  let x = 32
  tags.forEach((name, i) => {
    const w = Math.min(154, 22 + name.length * 11)
    body += group(
      rect(x, 196, w, 36, t.surface, 6, ` stroke="${t.border}"`) +
        text(x + w / 2, 220, name, 18, t.bright, 'middle', '', w - 14),
      'reveal',
      i * 0.19 + 0.9,
    )
    x += w + 10
  })
  body +=
    stroke('M547 201l4 8 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1Z', t.bright, 2) +
    text(599, 221, r.stars, 21, t.text, 'end', '', 37)
  return [630, 260, body, `${title}. ${desc} ${tags.join(', ')}. ${r.stars} stars.`, sample]
}

import { config, repeat } from '../lib/utils.mjs'
import { rect } from '../lib/svg.mjs'
import { group, fx } from '../lib/animations.mjs'
export function languages({ heading, text, t }, { languages: rows, sample }) {
  let body = heading('languages', 630),
    index = 0
  if (!rows.length) body += text(315, 245, config.labels.empty, 26, t.muted, 'middle')
  rows.forEach(({ name, pct, cells }, i) => {
    const color = t.languages[i],
      delay = index * 0.014
    const y = 242 + (i - (rows.length - 1) / 2) * 41
    const label = pct < 0.1 ? '<0.1%' : Number(pct.toFixed(1)) + '%'
    body += group(
      rect(303, y - 14, 18, 18, color, 3) +
        text(337, y + 2, name, 23, t.text, 'start', '', 162) +
        text(595, y + 2, label, 23, t.text, 'end'),
      'reveal',
      delay,
    )
    body += repeat(cells, () => {
      const j = index++
      return rect(
        35 + (j % 10) * 24,
        121 + Math.floor(j / 10) * 24,
        20,
        20,
        color,
        3,
        fx('fill', j * 0.014),
      )
    })
  })
  body += text(315, 390, config.labels.languages, 21, t.muted, 'middle')
  return [
    630,
    420,
    body,
    config.labels.languages + '. ' + rows.map((r) => r.name + ' ' + r.pct.toFixed(1) + '%').join(', '),
    sample,
  ]
}

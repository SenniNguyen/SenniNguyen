import { createHash } from 'node:crypto'
import { config } from '../lib/utils.mjs'
import { rect, stroke } from '../lib/svg.mjs'
import { group, fx } from '../lib/animations.mjs'
export function about({ text, heading, t }) {
  const { story, labels } = config,
    len = (story.length - 1) * 56,
    h = 161 + len
  const branch = `M65 116v${len}`
  let body =
    heading('about') +
    stroke(branch, t.border, 4) +
    stroke(branch, t.primary, 3, ` stroke-dasharray="${len}"${fx('draw', 0, '--len:' + len)}`) +
    rect(62, 116, 6, 14, t.text, 0, ' opacity="0"' + fx('scan', 0, '--travel:' + len + 'px'))
  story.forEach(([date, msg], i) => {
    const y = 116 + i * 56
    const hash = createHash('sha256').update(msg).digest('hex').slice(0, 7)
    body += group(
      rect(52, y - 13, 26, 26, t.card) +
        rect(56, y - 9, 18, 18, i ? t.primary : t.text, 2, fx('pulse', i * 0.3)) +
        text(106, y + 8, hash, 22, t.bright) +
        text(236, y + 8, msg, 25, t.text, 'start', '', i ? 808 : 650) +
        (!i ? text(901, y + 7, labels.head, 19, t.bright) : '') +
        text(1236, y + 7, date, 23, t.muted, 'end'),
      'reveal',
      i * 0.22,
    )
  })
  return [1280, h, body, 'Origin story. ' + story.map((row) => row.join(' ')).join(' ')]
}

export function bio({ text, t }) {
  const { title, signature, lines } = config.bio
  const height = 126 + lines.length * 39
  const body =
    text(44, 56, title, 32, t.text, 'start', ' font-weight="bold"') +
    text(1236, 54, signature, 22, t.bright, 'end') +
    stroke(`M48 94v${height - 134}`, t.primary, 5) +
    lines
      .map((line, i) =>
        group(
          text(78, 117 + i * 39, line, 26, i ? t.muted : t.text, 'start', '', 1155),
          'reveal',
          i * 0.14,
        ),
      )
      .join('')
  return [1280, height, body, title + '. ' + lines.join(' ')]
}

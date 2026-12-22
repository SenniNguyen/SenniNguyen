import { config } from '../lib/utils.mjs'
import { rect, fade, stroke } from '../lib/svg.mjs'
import { icon } from '../lib/icons.mjs'
import { group, fx } from '../lib/animations.mjs'
export function stack({ heading, text, t }) {
  const skills = config.skills.slice(0, 16)
  const cols = skills.length > 8 ? Math.ceil(skills.length / 2) : skills.length
  const wide = cols <= 5
  const step = wide ? 241 : 151
  const height = wide ? 102 : 134
  let body = heading('stack')
  skills.forEach((skill, i) => {
    const row = Math.floor(i / cols),
      col = i % cols,
      n = Math.min(cols, skills.length - cols * row)
    const x = Math.round(640 + (col - n / 2) * step + 7),
      y = 88 + row * (height + 14),
      w = step - 14
    const delay = (col + row) * 0.13
    body += group(
      rect(x, y, w, height, t.surface, 10, ` stroke="${t.border}" stroke-width="2"`) +
        stroke(`M${x + w - 28} ${y + 1}h19q8 0 8 8v19`, t.primary, 2, fx('pulse', delay)) +
        rect(x + w - 20, y + 13, 7, 7, t.bright, 0, fx('pulse', delay)) +
        fade(0.3, rect(x + 10, y + 10, 6, 6, t.border) + rect(x + 18, y + 18, 6, 6, t.border)) +
        group(
          icon(skill, x + (wide ? 20 : 42), y + (wide ? 27 : 22), wide ? 48 : 54, t.text),
          'flip',
          delay,
        ) +
        (wide
          ? text(x + 84, y + 59, skill, 23, t.text, 'start', '', 134)
          : text(x + 68, y + 111, skill, 20, t.muted, 'middle', '', 128)),
      'ripple',
      delay,
    )
  })
  return [
    1280,
    112 + (height + 14) * Math.ceil(skills.length / cols),
    body,
    'Skills and tools. ' + skills.join(', '),
  ]
}

import { config, repeat } from '../lib/utils.mjs'
import { rect } from '../lib/svg.mjs'
import { group, fx } from '../lib/animations.mjs'
export function stats({ heading, t, text }, { stats: values, sample }) {
  const labels = config.labels.stats
  let body = heading('stats', 630)
  values.forEach((v, i) => {
    const x = 78 + 118 * i
    const n = v ? Math.max(1, Math.round((Math.log1p(v) / Math.log1p(Math.max(...values))) * 10)) : 0
    const blocks = repeat(10, (j) => {
      const y = 302 - j * 15
      const level = n === 1 ? 4 : 2 + Math.round((3 * j) / (n - 1))
      return rect(
        x - 34,
        y,
        68,
        11,
        j < n ? t.grid[level] : t.surface,
        1,
        j < n ? fx('drop', j * 0.09 + i * 0.06) : '',
      )
    })
    body +=
      blocks +
      group(
        text(x, 295 - n * 15, v, 36, t.text, 'middle', ' font-weight="bold"', 110),
        'reveal',
        n * 0.09,
      ) +
      text(x, 347, labels[i], 23, t.muted, 'middle')
  })
  body += text(315, 388, config.labels.scope, 18, t.muted, 'middle', '', 575)
  return [
    630,
    420,
    body,
    labels.map((s, i) => s + ' ' + values[i]).join(', ') + '. ' + config.labels.scope,
    sample,
  ]
}

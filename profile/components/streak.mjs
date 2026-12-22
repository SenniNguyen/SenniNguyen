import { config, repeat } from '../lib/utils.mjs'
import { streaks } from '../lib/data.mjs'
import { rect, stroke } from '../lib/svg.mjs'
import { group, fx } from '../lib/animations.mjs'

const short = (date) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
export function streak({ heading, text, t, light }, { days, sample }) {
  const { current, longest, total } = streaks(days, days.at(-1)[0])
  const first = days[0][0],
    last = days.at(-1)[0]
  const offset = new Date(first).getUTCDay()
  let body = heading('streak'),
    mark = -3
  const max = Math.max(1, ...days.map(([, n]) => n))
  const weeks = []
  days.forEach(([date, n], i) => {
    const dow = (i + offset) % 7,
      w = Math.floor((i + offset) / 7)
    const x = 91 + 16 * w,
      y = 178 + 22 * dow
    if (date.endsWith('-01') && w - mark >= 3 && w < 52) {
      body += text(x, 151, short(date).slice(0, 3), 20, t.muted)
      mark = w
    }
    const lvl = n ? 1 + Math.round(4 * Math.sqrt(n / max)) : 0
    const j = longest.indexOf(date)
    weeks[w] =
      (weeks[w] || '') +
      rect(x, y, 14, 14, t.grid[lvl], 2, n ? fx('fill', w * 0.025) : '') +
      (j === -1
        ? ''
        : rect(x, y, 14, 14, 'none', 2, ` stroke="${t.bright}"`) +
          rect(
            x,
            y,
            14,
            14,
            t.silver,
            2,
            ` stroke="${light ? t.deep : t.bright}" stroke-width="2" opacity="0"` +
              fx('streak', (j * 1.9) / longest.length),
          ))
  })
  body += weeks.map((v, i) => group(v, 'reveal', i * 0.026)).join('')
  body += ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    .map((s, i) => text(40, 192 + i * 22, s, 19, t.muted))
    .join('')
  const span = first + ' — ' + last
  body +=
    text(42, 388, span, 22, t.muted) +
    text(666, 388, config.labels.legend[0], 18, t.muted) +
    repeat(6, (i) => rect(724 + i * 22, 373, 17, 17, t.grid[i], 3)) +
    text(867, 388, config.labels.legend[1], 18, t.muted)
  body += stroke('M962 110V394', t.border)
  const dates = (run) => (run.length ? [...new Set([short(run[0]), short(run.at(-1))])].join(' – ') : '')
  const counts = [total, current.length, longest.length]
  counts.forEach((v, i) => {
    const y = 129 + i * 105
    body +=
      text(994, y, config.labels.streak[i], 21, t.muted) +
      text(994, y + 46, v, 42, i ? t.bright : t.text, 'start', ' font-weight="bold"')
    if (i)
      body += text(
        1238,
        y + 44,
        dates(i === 1 ? current : longest),
        18,
        t.muted,
        'end',
        '',
        v >= 100 ? 164 : 186,
      )
  })
  return [
    1280,
    440,
    body,
    `${span}. ${total} contributions. Current streak ${current.length} days. Longest streak ${longest.length} days, ${dates(longest)}.`,
    sample,
  ]
}

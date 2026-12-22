import { config, repeat } from '../lib/utils.mjs'
import { rect } from '../lib/svg.mjs'
import { group, fx } from '../lib/animations.mjs'
export function footer({ text, t }) {
  const [cmd, done, motto, signature] = config.footer
  const body =
    group(text(44, 53, cmd, 26), 'reveal') +
    repeat(60, (i) =>
      rect(44 + i * 20, 79, 16, 20, t.grid[1 + Math.floor(i / 12)], 1, fx('fill', i * 0.021)),
    ) +
    group(text(44, 142, done, 23, t.muted), 'done', 0.28) +
    text(44, 178, motto, 19, t.bright, 'start', ' letter-spacing="3"') +
    text(1236, 174, signature, 21, t.muted, 'end')
  return [1280, 200, body, config.footer.join(' '), false, t.bg]
}

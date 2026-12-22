import { readFile } from 'node:fs/promises'
import { config, rng, repeat } from '../lib/utils.mjs'
import { rect, path, stroke, move, fade, gradient } from '../lib/svg.mjs'
import { group, fx } from '../lib/animations.mjs'
import { portrait } from '../lib/warrior.mjs'
import { wordmark } from '../lib/pixel-font.mjs'

function ridge(random, y, amplitude) {
  let d = `M0 460V${y}`
  for (let x = 0; x < 630; x += 6) {
    const peak = Math.sin(x * 0.044) + Math.sin(x * 0.013) + random() * 0.5
    d += `h6V${y + Math.round((amplitude * peak) / 5) * 5}`
  }
  return d + 'V460Z'
}
export async function header({ t, text, light }) {
  const id = config.identity,
    random = rng(config.motion.seed)
  const sky = t.sky
  const pixel = id.portrait.mode === 'pixel'
  const logo = id.logo ? (await readFile('profile/assets/' + id.logo)).toString('base64') : ''
  const defs = `<defs>${gradient('sky', sky, true)}${gradient('ink', light ? [t.deep, t.primary, t.violet] : [t.white, t.silver, '#D2AAFF'], true)}
    <linearGradient id="horizon"><stop offset=".48" stop-color="${t.bg}" stop-opacity="0"/><stop offset="1" stop-color="${t.bg}"/></linearGradient>
    <radialGradient id="moon"><stop stop-color="${t.silver}"/><stop offset=".74" stop-color="${t.moon[0]}"/><stop offset="1" stop-color="${t.moon[1]}"/></radialGradient>
    <pattern id="matrix" width="17" height="17" patternUnits="userSpaceOnUse"><rect width="15" height="15" rx="1" fill="${t.bright}"/></pattern></defs>`
  const landscape =
    rect(0, 0, 640, 460, 'url(#sky)') +
    `<circle cx="267" cy="228" r="164" fill="url(#moon)"/><circle cx="267" cy="228" r="177" fill="none" stroke="${t.silver}" opacity=".35" stroke-width="2"/>` +
    fade(
      0.52,
      repeat(22, () =>
        rect(
          Math.floor(random() * 120) * 4,
          Math.floor(36 + random() * 37) * 4,
          Math.floor(12 + random() * 30) * 4,
          4,
          t.grid[2],
        ),
      ),
    ) +
    t.ridges.map((c, i) => path(ridge(random, 300 + 46 * i, 26 - i * 2), c)).join('') +
    rect(0, 0, 646, 460, 'url(#horizon)')
  const stars = repeat(config.motion.particles, (i) => {
    const x = Math.floor(random() * 1260),
      y = Math.floor(random() * 450),
      s = i % 8 === 0 ? 6 : 3
    if (x > 550 && y > 36 && y < 425) return ''
    return fade(0.18 + random() * 0.6, rect(x, y, s, s, i % 2 ? t.bright : t.text))
  })
  const sparks = repeat(7, (i) =>
    group(
      repeat(6, () => {
        const x = Math.floor(random() * 525),
          y = Math.floor(random() * 430 + 30)
        if (x > 155 && x < 390 && y > 80 && y < 375) return ''
        return rect(x, y, 6, 6, i % 2 ? t.silver : t.bright)
      }),
      'drift',
      -i * 1.4,
    ),
  )
  const fire =
    path(
      'M87 458L58 365L100 395L82 301L108 324L69 172L136 281L128 219L205 425L362 376L428 238L419 296L509 145L459 335L493 301L458 400L522 340L473 460Z',
      t.primary,
    ) +
    path(
      'M92 460L63 384L113 432L97 355L124 384L98 249L175 406L390 421L473 233L442 391L476 349L442 460Z',
      t.silver,
    )
  const lightning = stroke(
    'M148 80L86 180H110L58 274L93 258L48 346M446 89L497 163H475L532 241L502 229L549 332',
    t.silver,
    4,
  )
  const backdrop =
    defs +
    landscape +
    stars +
    fade(0.6, group(fire, 'aura')) +
    `<g opacity="0"${fx('flash')}>${lightning}</g>` +
    `<circle cx="274" cy="269" r="147" fill="none" stroke="${t.silver}" stroke-width="4" opacity="0"${fx('ring')}/>` +
    group(sparks, 'charge') +
    move(pixel ? 0 : -14, pixel ? -12 : 0, await portrait(t), pixel ? 4.45 : 4) +
    sparks
  const grid =
    fade(light ? 0.055 : 0.075, rect(561, 102, 680, 170, 'url(#matrix)')) +
    fade(
      0.18,
      repeat(30, (i) =>
        rect(
          561 + 17 * Math.floor(random() * 40),
          102 + 17 * Math.floor(random() * 10),
          15,
          15,
          t.bright,
          0,
          fx('fill', random() * 2),
        ),
      ),
    )
  const marks = stroke('M25 58V25H58M1222 25H1255V58M1255 402V435H1222M25 402V435H58', t.bright, 3)
  const body =
    backdrop +
    marks +
    grid +
    (logo
      ? `<image x="574" y="21" width="116" height="65" ${light ? 'style="filter:drop-shadow(0 1px 1.5px #581C8799)"' : ''} href="data:image/png;base64,${logo}"/>`
      : '') +
    text(logo ? 708 : 578, 64, id.eyebrow, 21, t.bright, 'start', ' letter-spacing="3"') +
    move(578, 102, wordmark(id.name, 648)) +
    repeat(6, (i) =>
      fade(0.62, rect(1095 + i * 21, 91 - (i % 3) * 8, 7, 7, t.bright, 0, fx('drift', -i * 2))),
    ) +
    text(578, 308, id.role, 27, t.text, 'start', ' font-weight="bold"', 650) +
    text(578, 351, id.focus, 26, t.muted, 'start', '', 645) +
    repeat(4, (i) => rect(578 + 17 * i, 399, 12, 12, t.grid[5 - i], 0, fx('pulse', i * 0.25))) +
    text(670, 413, id.tagline, 23, t.bright, 'start', '', 552)
  return [
    1280,
    460,
    body,
    `${pixel ? 'Pixel portrait of ' + id.realName + '. ' : ''}${id.name} — ${id.role}. ${id.focus}. ${id.tagline}`,
    false,
    t.bg,
  ]
}

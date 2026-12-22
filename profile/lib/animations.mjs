import { config } from './utils.mjs'

const effects = {
  reveal: '0%,100%{opacity:.78;transform:translateY(3px)}12%,95%{opacity:1;transform:none}',
  ripple: '0%,100%{opacity:.8;transform:scale(.97)}12%,94%{opacity:1;transform:none}',
  flip: '0%,100%{transform:scaleX(.78)}10%,94%{transform:none}',
  pulse: '0%,100%{opacity:.55}20%,50%,90%{opacity:1}70%{opacity:.7}',
  drift:
    '0%,100%{opacity:.1;transform:translate(-9px,13px)}20%,68%{opacity:1}92%{opacity:.15;transform:translate(7px,-28px)}',
  charge: '0%,100%{opacity:0;transform:scale(1.35)}11%{opacity:1}23%,95%{opacity:0;transform:scale(.6)}',
  aura: '0%,100%{opacity:.45;transform:scaleY(.78)}17%,85%{opacity:1;transform:scaleY(1)}45%,75%{opacity:.79;transform:scaleY(.97)}54%{opacity:.94}',
  shine: '0%,5%,13%,100%{opacity:0}9%{opacity:1}',
  flash: '0%,11%,38%,65%,92%,100%{opacity:0}19%,25%,71%{opacity:.8}22%,69%{opacity:.3}',
  transform: '0%,11%,93%,100%{opacity:0}23%{opacity:.95}40%,80%{opacity:.32}',
  ring: '0%,14%,100%{opacity:0;transform:scale(.45)}18%{opacity:.75}27%,94%{opacity:0;transform:scale(1.6)}',
  sweep:
    '0%,84%{opacity:0;transform:translateX(-220px)}88%,93%{opacity:.32}96%,100%{opacity:0;transform:translateX(1350px)}',
  draw: '0%,100%{stroke-dashoffset:var(--len)}16%,90%{stroke-dashoffset:0}',
  scan: '0%,9%{opacity:0;transform:translateY(-15px)}12%{opacity:1}28%,100%{opacity:0;transform:translateY(var(--travel))}',
  drop: '0%,100%{opacity:.28;transform:translateY(-14px)}8%,95%{opacity:1;transform:none}',
  fill: '0%,100%{opacity:.14}5%,97%{opacity:1}',
  done: '0%,13%,100%{opacity:0}19%,96%{opacity:1}',
  streak: '0%,27%,64%,100%{opacity:0}32%,49%{opacity:1}',
}
export function css(body, index) {
  const { enabled, seconds, stagger } = config.motion
  if (!enabled) return ''
  const duration = Math.min(14, Math.max(10, seconds + (index % 5) * stagger))
  const used = Object.entries(effects).filter(([key]) => body.includes('class="' + key + '"'))
  return (
    '@media (prefers-reduced-motion:no-preference){' +
    used
      .map(
        ([k, v]) =>
          '@keyframes ' +
          k +
          '{' +
          v +
          '}.' +
          k +
          '{transform-box:fill-box;transform-origin:' +
          (k === 'aura' ? 'bottom' : 'center') +
          ';animation:' +
          k +
          ' ' +
          duration +
          's ease-in-out calc(var(--d,0s) - ' +
          (index * stagger).toFixed(2) +
          's) infinite both}',
      )
      .join('') +
    '}'
  )
}
export const fx = (name, delay = 0, other = '') =>
  name ? ` class="${name}" style="--d:${delay.toFixed(3)}s;${other}"` : ''
export const group = (content, name, d = 0, other = '') => `<g${fx(name, d, other)}>${content}</g>`

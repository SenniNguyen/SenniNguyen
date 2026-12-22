import { icon } from '../lib/icons.mjs'
import { group } from '../lib/animations.mjs'
import { rect, stroke } from '../lib/svg.mjs'
export function link({ t, text }, { name }) {
  const body =
    icon(name, 30, 22, 44, t.text) +
    text(94, 54, name, 25) +
    group(
      rect(245, 31, 10, 10, t.primary) +
        rect(259, 45, 10, 10, t.bright) +
        rect(245, 45, 10, 10, t.border),
      'pulse',
    )
  return [296, 88, body, name]
}

export function payment({ t, text }, { options: o }) {
  const methods = o.banks.join('  /  ')
  const contact = o.action + ' on ' + o.contact + '  @' + o.handle
  const body =
    stroke('M42 48L65 34L88 48ZM46 54H84M51 60V76M65 60V76M79 60V76M44 82H86', t.bright, 4) +
    text(116, 48, o.label, 21, t.muted) +
    text(116, 85, methods, 27, t.text, 'start', '', 488) +
    text(1168, 68, contact, 22, t.bright, 'end', '', 540) +
    stroke('M1201 73l27-27m-22 0h22v22', t.bright, 4)
  return [1280, 116, body, o.label + '. ' + o.banks.join(' and ') + '. ' + contact]
}

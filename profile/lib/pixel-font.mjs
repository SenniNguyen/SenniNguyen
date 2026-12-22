import { path, move, fade } from './svg.mjs'
import { fx } from './animations.mjs'
const letters = {
  S: ['0111111', '1111111', '1100000', '1111110', '0111111', '0000011', '0000011', '1111111', '1111110'],
  E: ['1111111', '1111111', '1100000', '1111110', '1111110', '1100000', '1100000', '1111111', '1111111'],
  N: ['1100011', '1110011', '1110011', '1111011', '1101111', '1100111', '1100111', '1100011', '1100011'],
  I: ['11111', '11111', '01110', '01110', '01110', '01110', '01110', '11111', '11111'],
}
const common = {
  A: '0e11111f111111',
  B: '1e11111e11111e',
  C: '0f10101010100f',
  D: '1e11111111111e',
  F: '1f10101e101010',
  G: '0f10101711110f',
  H: '1111111f111111',
  J: '0702020212120c',
  K: '11121418141211',
  L: '1010101010101f',
  M: '111b1515111111',
  O: '0e11111111110e',
  P: '1e11111e101010',
  Q: '0e11111115120d',
  R: '1e11111e141211',
  T: '1f040404040404',
  U: '1111111111110e',
  V: '11111111110a04',
  W: '11111115151b11',
  X: '11110a040a1111',
  Y: '11110a04040404',
  Z: '1f01020408101f',
}
export function wordmark(str, w = 655, h = 153) {
  let col = 0
  const cols = []
  for (const l of str.toUpperCase()) {
    const rows =
      letters[l] ?? common[l]?.match(/../g).map((n) => parseInt(n, 16).toString(2).padStart(5, '0'))
    if (!rows) throw Error('Use letters A-Z for the pixel name.')
    for (let x = 0; x < rows[0].length; x++, col++) {
      let d = ''
      for (let y = 0; y < 9; y++)
        if (rows[Math.floor((y * rows.length) / 9)][x] === '1') d += `M${col * 17} ${y * 17}h16v16h-16Z`
      cols.push(d)
    }
    col++
  }
  const scale = Math.min(w / ((col - 1) * 17), h / 153)
  const mask = path(cols.join(''), 'white')
  return move(
    0,
    0,
    `<defs><clipPath id="letters">${mask}</clipPath></defs><g clip-path="url(#letters)">` +
      path(`M0 0H${col * 17}V153H0Z`, 'url(#ink)') +
      cols
        .map((d, i) => fade(0.54, path(d, 'white', ' opacity="0"' + fx('shine', i * 0.043))))
        .join('') +
      `</g>`,
    scale,
  )
}

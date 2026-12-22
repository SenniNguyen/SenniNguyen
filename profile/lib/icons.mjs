import * as icons from 'simple-icons'
import { move, path, stroke, rect } from './svg.mjs'
import { group } from './animations.mjs'
const lineIcons = {
  'C#': 'M12 7Q10 4 7 4C0 4 0 20 7 20Q10 20 12 17M16 7L14 18M21 7L19 18M13 10H23M12 15H22',
  Backend: 'M2 3H22V10H2ZM2 14H22V21H2ZM5 6.5H8M5 17.5H8M17 6.5H19M17 17.5H19',
  Frontend: 'M2 3H22V21H2ZM2 8H22M5 5.5H7M10 5.5H12M9 11L6 14.5L9 18M15 11L18 14.5L15 18',
  Email: 'M2 5H22V19H2ZM2 5L12 13L22 5',
  LinkedIn: 'M4 9V21M4 4V5M10 9V21M10 15Q10 10 15 10T20 15V21',
  Java: 'M4 12H17V16Q17 20 10 20T4 16ZM17 13H21V16L17 17M3 22H19M9 10C3 6 14 6 10 1M13 10Q10 7 15 5',
  'VS Code': 'M16 2L22 5V19L16 22L2 8L5 6L16 15ZM16 2L2 16L5 18L16 9',
}
export function icon(name, x, y, size, color) {
  const key =
    'si' +
    (name === 'HTML' ? 'HTML5' : name)
      .toLowerCase()
      .replaceAll('.', 'dot')
      .replaceAll('+', 'plus')
      .replaceAll(' ', '')
  const logo = Object.entries(icons).find(([k]) => k.toLowerCase() === key)?.[1]
  if (!logo && !lineIcons[name]) throw Error('No icon for ' + name)
  return move(
    x,
    y,
    logo ? path(logo.path, color) : stroke(lineIcons[name], color, name === 'LinkedIn' ? 3 : 1.8),
    size / 24,
  )
}
const sprites = {
  rocket: [
    '         333',
    '       33443',
    '      344243',
    '     3444433',
    '  333432343',
    ' 3223432343',
    '3223444433',
    '  23444322',
    '   233222',
    ' 42 2 32',
    '24    3',
    '4',
  ],
  bot: [
    '     44',
    '     22',
    '   333333',
    '  32222223',
    ' 3222222223',
    ' 3111111113',
    '431144114134',
    '431144114134',
    ' 3222222223',
    '  33333333',
    '   2    2',
  ],
  cube: [
    '     44',
    '   443344',
    ' 4433333344',
    '433333333334',
    '234433334411',
    '222244441111',
    '222222111111',
    '222222111111',
    '222222111111',
    ' 2222211111',
    '   222111',
    '     21',
  ],
  gear: [
    '    3333',
    ' 33 3223 33',
    ' 3233223323',
    '  32222223',
    '33222  22233',
    '3222    2223',
    '3222    2223',
    '33222  22233',
    '  32222223',
    ' 3233223323',
    ' 33 3223 33',
    '    3333',
  ],
}
export function sprite(key, t) {
  const colors = [null, t.grid[2], t.primary, t.grid[4], t.text]
  return sprites[key]
    .map((row, y) =>
      group(
        [...row].map((v, x) => (v === ' ' ? '' : rect(x * 6, y * 6, 6, 6, colors[v]))).join(''),
        'ripple',
        y * 0.07,
      ),
    )
    .join('')
}

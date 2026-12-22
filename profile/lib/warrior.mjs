import sharp from 'sharp'
import { config, repeat } from './utils.mjs'
import { path, move } from './svg.mjs'
import { group } from './animations.mjs'

// Scan-convert the original sprite on a 148 x 115 grid. Adjacent runs
// sharing a colour become a single path per material.
function bitmap(w, h) {
  const cells = Array.from({ length: h }, () => Array(w))
  function paint(c, ...shapes) {
    for (const shape of shapes) {
      const p = shape.split(' ').map((s) => s.split(',').map(Number))
      for (let y = 0; y < h; y++) {
        const edges = []
        for (let i = 0; i < p.length; i++) {
          const [a, b] = p[i],
            [u, v] = p[(i + 1) % p.length]
          if (b > y + 0.5 !== v > y + 0.5)
            edges.push(Math.round(a + ((u - a) * (y + 0.5 - b)) / (v - b)))
        }
        edges.sort((a, b) => a - b)
        for (let i = 0; i < edges.length; i += 2)
          cells[y].fill(c, Math.max(0, edges[i]), Math.max(0, edges[i + 1]))
      }
    }
  }
  function paths() {
    const runs = new Map()
    cells.forEach((row, y) => {
      for (let x = 0; x < w; ) {
        const c = row[x],
          a = x++
        while (x < w && row[x] === c) x++
        if (c) runs.set(c, (runs.get(c) || '') + 'M' + a + ' ' + y + 'h' + (x - a) + 'v1H' + a + 'Z')
      }
    })
    return [...runs].map(([color, d]) => path(d, color)).join('')
  }
  return { cells, paint, paths }
}

export function warrior() {
  const { paint: p, paths } = bitmap(148, 115)
  const { ink, black, shade, mid, violet, lilac, ice, white, skin, sun, rose, shadow, metal, steel } =
    config.warrior
  // Wind-blown double scarf
  p(ink, '66,68 50,62 39,63 23,57 4,58 -4,53 2,65 18,71 33,71 10,77 0,90 26,82 39,84 69,76')
  p(
    mid,
    '62,69 45,64 36,65 23,59 3,59 0,57 3,64 17,69 42,70 55,76',
    '51,72 29,73 13,78 5,86 23,80 40,82 58,75',
  )
  p(violet, '0,58 19,60 28,62 41,67 53,67 61,73 34,68 26,64 11,64', '13,78 29,74 46,75 23,77 11,81')
  p(lilac, '0,57 21,59 34,64 23,62 4,60', '16,77 31,73 43,74 29,75')
  // Neck and profile
  p(ink, '48,40 74,26 95,39 94,53 100,61 95,63 95,69 89,79 82,82 79,94 48,83 58,62')
  p(shadow, '63,50 80,68 76,88 54,77')
  p(rose, '62,56 74,35 93,43 92,54 98,61 93,62 93,69 88,77 78,74 64,65')
  p(skin, '68,44 83,36 92,45 91,54 98,61 92,62 92,69 88,76 81,73 73,65 74,60 70,59')
  p(
    sun,
    '85,49 90,47 90,54 97,60 90,60',
    '78,60 89,55 87,61 83,65 82,67 77,64',
    '84,71 90,70 88,76 84,74',
  )
  p(shadow, '71,50 78,52 88,55 76,59', '62,53 56,50 54,55 59,64 65,65 68,60')
  p(skin, '64,56 58,52 56,54 61,62 64,62 60,57 63,59')
  p(ink, '73,47 89,53 88,56 79,56', '78,53 88,55 84,58 80,57', '85,67 94,65 92,67', '90,60 93,62 91,63')
  p(white, '78,53 88,55 84,57 80,56')
  p(violet, '84,54 87,54 86,57 84,57')
  p(rose, '79,61 85,59 81,62', '86,69 91,68 89,70')
  // Layered swept-back hair, long silver forelock
  p(
    ink,
    '58,63 46,65 50,61 34,60 42,56 24,49 39,48 20,33 41,38 29,18 52,29 43,7 64,23 62,4 78,20 87,10 86,25 106,19 96,32 110,31 96,43 100,51 89,46 88,52 79,44 75,56 68,49 67,61 61,52 56,52',
  )
  p(
    shade,
    '54,60 40,59 46,56 31,51 51,51 31,39 47,43 35,24 57,35 48,14 69,30 65,10 78,26 85,16 82,29 101,22 90,36 105,33 94,42 97,48 85,41 86,48 78,41 74,52 67,44 65,56 61,50 54,50',
  )
  p(
    mid,
    '30,38 47,42 40,33 63,42 47,41 57,48',
    '39,26 60,36 55,25 70,40 55,36 60,40',
    '49,14 68,29 67,21 76,34 68,33',
    '35,51 56,51 49,48 61,51 48,54',
    '67,11 78,24 83,19 79,32',
    '66,43 74,42 74,50',
    '81,31 99,24 90,34 87,33 83,38',
  )
  p(
    violet,
    '24,35 43,39 53,45 39,40',
    '32,21 53,30 62,38 46,30 51,35 42,31',
    '45,10 64,24 72,34 59,23 62,30 53,22',
    '64,7 77,23 78,30 71,19 73,25',
    '86,12 84,26 79,32',
    '87,29 104,20 96,29',
    '27,50 50,49 40,52',
    '39,59 55,56 49,60',
  )
  p(
    lilac,
    '30,20 52,29 55,32 43,27 47,31',
    '44,8 62,21 52,16 55,22',
    '63,5 75,20 66,13',
    '21,34 43,38 44,40',
    '24,49 41,48 36,50',
    '83,26 105,19 96,24',
    '61,37 70,40 73,46',
  )
  p(
    ice,
    '44,8 54,15 48,13 50,18',
    '63,5 70,13 65,10 66,15',
    '31,20 43,25 36,24 40,28',
    '70,37 83,27 92,26 83,35 96,30 108,31 94,40 97,48 86,41 87,48 78,40 75,51',
  )
  p(steel, '79,37 91,32 84,38 93,36 96,46 86,39 86,45', '72,39 77,37 75,47')
  p(
    white,
    '68,38 81,27 93,25 85,29 81,33 77,33',
    '82,36 95,29 108,31 99,32 95,36 96,32',
    '95,37 97,46 93,40',
    '63,5 67,9 64,8',
  )
  // Jacket, pauldrons and chest
  p(ink, '53,69 77,80 100,81 112,90 123,115 15,115 23,95 36,82 50,80')
  p(shade, '83,83 99,83 109,91 120,115 88,115', '35,88 54,81 86,90 92,115 22,115')
  p(metal, '92,85 101,85 109,93 111,103 100,96 92,96', '59,89 79,98 85,112 65,104')
  p(
    black,
    '53,91 76,102 82,115 45,115',
    '83,94 97,91 105,98 94,97 89,104',
    '97,99 107,101 117,115 88,115',
  )
  p(
    ink,
    '56,89 68,99 65,115 19,115 24,94 36,83 48,82',
    '79,93 87,101 91,115 86,115',
    '99,102 109,105 114,115 97,115',
  )
  p(metal, '22,107 27,95 38,85 49,84 64,96 43,90 33,94', '25,108 39,95 55,96 63,100 36,100')
  p(black, '20,115 32,103 57,102 62,107 35,106 27,115', '38,110 56,108 51,115 33,115')
  p(steel, '25,100 28,93 37,85 49,84 54,88 38,87', '98,84 103,85 111,95 107,94')
  p(
    violet,
    '21,114 35,99 57,99 62,102 37,102 26,115',
    '67,100 78,105 81,111 76,107',
    '94,93 100,91 108,97 100,94',
    '105,86 112,92 123,115 119,115',
  )
  p(
    lilac,
    '19,115 28,94 38,85 45,85 34,91 27,105',
    '30,105 36,99 51,99 36,101',
    '106,87 114,96 120,111 112,97',
  )
  // High collar and asymmetric folds
  p(ink, '39,63 58,65 73,75 87,79 102,75 98,87 83,101 68,96 46,82')
  p(mid, '42,65 57,67 74,77 87,81 99,78 96,86 82,98 69,94 48,81')
  p(violet, '42,65 57,67 76,79 94,82 82,86 61,76 50,75', '50,82 65,86 82,94 91,89 82,97 66,91')
  p(shade, '45,69 65,76 53,74 62,79 86,88 96,83 83,93 67,84 49,80', '67,92 79,94 82,97')
  p(lilac, '40,64 57,66 76,78 65,74 52,68 45,68 49,76', '83,80 100,77 97,81 88,83', '48,80 61,84 51,83')
  p(ice, '41,64 55,66 46,66 46,69', '23,103 28,93 37,85 31,93', '94,79 100,77 98,80')
  p(white, '62,62 65,62 65,65 62,65')
  const emblem = ['11101001', '10001101', '11101111', '00101011', '11101001']
  const sn = emblem
    .map((s, y) => repeat(s.length, (x) => (s[x] === '1' ? `M${x + 96} ${y + 105}h1v1h-1Z` : '')))
    .join('')
  return `<g shape-rendering="crispEdges">${paths()}${path(sn, ice)}${group(
    path(
      'M79 54h5v1h3v1h-6Z M63 6l14 17-11-10Z M45 10l18 13-13-8Z M29 94l8-8h10l-11 2Z M43 66l12 1 20 12-22-11Z',
      white,
    ),
    'transform',
  )}</g>`
}

export async function portrait(t) {
  const opts = config.identity.portrait
  if (opts.mode === 'warrior') return warrior()
  if (opts.mode === 'pixel') {
    const { data, info } = await sharp('profile/assets/' + opts.file)
      .toColourspace('srgb')
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const { cells, paths } = bitmap(info.width, info.height)
    for (let y = 0; y < info.height; y++)
      for (let x = 0; x < info.width; x++) {
        const i = 4 * (y * info.width + x)
        if (data[i + 3] >= 128)
          cells[y][x] = t.portrait[Math.round((data[i] * (t.portrait.length - 1)) / 255)]
      }
    return '<g shape-rendering="crispEdges">' + paths() + '</g>'
  }
  let image = sharp('profile/assets/' + opts.file).rotate()
  if (opts.crop) image = image.extract(opts.crop)
  const data = await image
    .resize(92, 92, { position: sharp.strategy.attention })
    .toColourspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer()
  const b = bitmap(92, 92)
  const colors = [t.bg, ...t.grid.slice(1), t.silver].sort(
    (a, b) => parseInt(a.slice(1, 3), 16) - parseInt(b.slice(1, 3), 16),
  )
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, blue, a] = data.subarray(i, i + 4)
    if (a < 128 || (opts.removeBackground && Math.hypot(r - data[0], g - data[1], blue - data[2]) < 28))
      continue
    b.cells[Math.floor(i / 368)][(i / 4) % 92] =
      colors[Math.round(((0.3 * r + 0.59 * g + 0.11 * blue) * 6) / 255)]
  }
  return move(23, 12, b.paths())
}

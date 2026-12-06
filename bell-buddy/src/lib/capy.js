// Bell Buddy's mascot: an original 16×14 pixel capybara, with eyes and its yuzu
// as separate layers so moods can swap them.

export const PALETTE = {
  o: '#3b2616', // outline
  b: '#a8743f', // fur
  l: '#c9945a', // snout
  d: '#5a3a20', // nostrils
  k: '#1a110a', // eyes
  w: '#ffffff', // shine
  y: '#f7a531', // yuzu
  Y: '#ffc766', // yuzu highlight
  g: '#5fae4e', // leaf
}

export const FACE = [
  '..oo........oo..',
  '.obo' + 'oooooooo' + 'obo.',
  '.o' + 'bbbbbbbbbbbb' + 'o.',
  'obbbbbbbbbbbbbbo',
  'obbbbbbbbbbbbbbo',
  'obbbbbbbbbbbbbbo',
  'obbbbbbbbbbbbbbo',
  'obb' + 'llllllllll' + 'bbo',
  'ob' + 'llllllllllll' + 'bo',
  'oblll' + 'd' + 'llll' + 'd' + 'lllbo',
  'ob' + 'llllllllllll' + 'bo',
  '.olllll' + 'oo' + 'lllll' + 'o.',
  '..oo' + 'llllllll' + 'oo..',
  '....' + 'oooooooo' + '....',
]

// eye layers: [x, y, pixels]. Open eyes are 2×2 with a shine; closed eyes are a flat line.
const OPEN_L = [[3, 4, 'wk'], [3, 5, 'kk']]
const OPEN_R = [[11, 4, 'wk'], [11, 5, 'kk']]
const SHUT_L = [[3, 5, 'kk']]
const SHUT_R = [[11, 5, 'kk']]
export const EYES = {
  open: [...OPEN_L, ...OPEN_R],
  closed: [...SHUT_L, ...SHUT_R],
  peek: [...SHUT_L, ...OPEN_R], // one eye open: class is coming
}

// yuzu, drawn above the head (rows -5..0)
export const YUZU = [
  '.....gg.',
  '...yyyy.',
  '..yYyyyy',
  '..yyyyyy',
  '...yyyy.',
]
export const YUZU_POS = { x: 4, y: -4 }

/** Pixel rows -> merged horizontal runs [{x, y, w, fill}] */
export function toRuns(rows, dx = 0, dy = 0) {
  const runs = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      let w = 1
      while (row[x + w] === ch) w++
      if (ch !== '.') runs.push({ x: x + dx, y: y + dy, w, fill: PALETTE[ch] })
      x += w
    }
  })
  return runs
}

/** Eye layer -> runs */
export function eyeRuns(kind) {
  return EYES[kind].flatMap(([x, y, chars]) => [...chars].map((ch, i) => ({ x: x + i, y, w: 1, fill: PALETTE[ch] })))
}

// Letter Buddy's mascot: an original 16×14 pixel carrier pigeon. Eyes and the
// envelope are separate layers so each mood can swap them.

export const PALETTE = {
  o: '#29263a', // outline
  g: '#a7a3bf', // feathers
  l: '#c9c6dc', // cheeks
  n: '#4fa58a', // neck shine, green
  m: '#8b6bb8', // neck shine, purple
  e: '#f08a24', // eye
  k: '#1b1924', // pupil
  w: '#f4f2f8', // cere (the white bump over the beak)
  b: '#3a3546', // beak
  p: '#ffffff', // paper
  f: '#cfcae3', // envelope fold
  r: '#e0473a', // wax seal
}

export const FACE = [
  '.....oooooo.....',
  '...oo' + 'gggggg' + 'oo...',
  '..o' + 'gggggggggg' + 'o..',
  '.o' + 'gggggggggggg' + 'o.',
  '.o' + 'gggggggggggg' + 'o.',
  '.o' + 'gggggggggggg' + 'o.',
  'o' + 'gggggg' + 'ww' + 'gggggg' + 'o',
  'o' + 'gggggg' + 'bb' + 'gggggg' + 'o',
  'o' + 'll' + 'gggg' + 'bb' + 'gggg' + 'll' + 'o',
  'onn' + 'gggggggggg' + 'nno',
  'onmnn' + 'gggggg' + 'nnmno',
  '.onmnn' + 'mmmm' + 'nnmno.',
  '..oonnm' + 'nn' + 'mnnoo..',
  '....' + 'oooooooo' + '....',
]

// eye layers: [x, y, pixels]
export const EYES = {
  open: [[3, 4, 'ee'], [3, 5, 'ek'], [11, 4, 'ee'], [11, 5, 'ke']],
  happy: [[4, 4, 'k'], [3, 5, 'k'], [5, 5, 'k'], [11, 4, 'k'], [10, 5, 'k'], [12, 5, 'k']],
  closed: [[3, 5, 'kk'], [11, 5, 'kk']],
}

// the letter it carries in its beak
export const ENVELOPES = {
  blank: ['oooooooo', 'ofppppfo', 'opfppfpo', 'oppffppo', 'oooooooo'],
  sealed: ['oooooooo', 'ofppppfo', 'opfrrfpo', 'opprrppo', 'oooooooo'],
}
export const ENVELOPE_POS = { x: 4, y: 9 }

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

export const envelopeRuns = (kind) => toRuns(ENVELOPES[kind], ENVELOPE_POS.x, ENVELOPE_POS.y)

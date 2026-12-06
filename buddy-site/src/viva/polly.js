// Polly, the Viva Buddy mascot: a pixel cockatiel with a grey body, a butter
// face and crest, orange cheeks and a white wing patch. Like a real cockatiel, its crest shows its mood: up when happy or
// curious, flat when worried.
//
// The silhouette is a set of row spans. The outline, rim shade and shine are
// worked out from it (the same trick as BUD), then the face is drawn on top.

export const PALETTE = {
  o: '#20231f', // outline (the Buddy family line)
  y: '#ffd84d', // butter face and crest
  s: '#efb22e', // face shade
  g: '#a19e96', // grey body
  G: '#827f78', // body shade
  h: '#fff3ad', // shine
  c: '#ff7a3a', // cheek patch
  k: '#20231f', // eye
  w: '#ffffff', // eye glint
  b: '#f2b49b', // beak
  B: '#b8735a', // beak tip
  m: '#f6f3ea', // white wing patch
  n: '#d6d1c3', // wing feather line
}

export const W = 18
export const H = 20

// [x0, x1] inclusive, keyed by row
const BODY = {
  6: [[6, 11]],
  7: [[5, 12]],
  8: [[4, 13]],
  9: [[3, 14]],
  10: [[3, 15]],
  11: [[2, 16]],
  12: [[2, 16]],
  13: [[2, 15]],
  14: [[2, 14]],
  15: [[2, 14]],
  16: [[2, 14]],
  17: [[1, 13]], // the tail sweeps out to the left
  18: [[0, 12]],
  19: [[0, 1], [5, 7], [10, 12]], // tail tip and feet
}

const CREST = {
  up: { 0: [[4, 6]], 1: [[4, 7]], 2: [[5, 8]], 3: [[1, 3], [6, 9]], 4: [[1, 4], [6, 10]], 5: [[2, 11]] },
  flat: { 3: [[0, 3]], 4: [[0, 8]], 5: [[1, 11]] },
}

const EYES = {
  open: [[10, 9, 'w'], [11, 9, 'k'], [10, 10, 'k'], [11, 10, 'k']],
  happy: [[9, 10, 'k'], [10, 9, 'k'], [11, 9, 'k'], [12, 10, 'k']],
  closed: [[9, 10, 'k'], [10, 10, 'k'], [11, 10, 'k']],
}

const BEAK = {
  shut: [[13, 11, 'b'], [14, 10, 'b'], [14, 11, 'b'], [15, 11, 'b'], [13, 12, 'b'], [14, 12, 'b'], [15, 12, 'b'], [14, 13, 'B']],
  open: [[13, 11, 'b'], [14, 10, 'b'], [14, 11, 'b'], [15, 11, 'b'], [13, 12, 'k'], [14, 12, 'k'], [15, 12, 'k'], [14, 13, 'b']],
}

const CHEEK = [[8, 11], [9, 11], [10, 11], [8, 12], [9, 12], [10, 12]]
const SHINE = [[6, 7], [7, 7], [5, 8]]
const WING = {
  m: [[3, 13], [4, 13], [5, 13], [3, 14], [4, 14], [5, 14], [6, 14], [3, 15], [7, 15], [3, 16], [4, 16], [5, 16], [6, 16], [7, 16]],
  n: [[4, 15], [5, 15], [6, 15], [4, 17], [5, 17], [6, 17], [7, 17]],
}

function maskFor(crest) {
  const spans = { ...BODY }
  for (const [y, s] of Object.entries(CREST[crest])) spans[y] = [...(spans[y] ?? []), ...s]
  return (x, y) => (spans[y] ?? []).some(([a, b]) => x >= a && x <= b)
}

/** Polly as pixel rows. */
export function parrotRows({ eyes = 'open', crest = 'up', beak = 'shut' } = {}) {
  const inShape = maskFor(crest)
  const edge = (x, y) => inShape(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !inShape(x + dx, y + dy))
  const grid = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (!inShape(x, y)) return '.'
      if (edge(x, y)) return 'o'
      const face = y <= 8 || (y <= 12 && x >= 7)
      if (y > 6 && (edge(x, y + 1) || edge(x + 1, y))) return face ? 's' : 'G'
      return face ? 'y' : 'g'
    }),
  )
  const put = (list, ch) => list.forEach(([x, y, c]) => (grid[y][x] = c ?? ch))
  put(SHINE, 'h')
  put(WING.m, 'm')
  put(WING.n, 'n')
  put(CHEEK, 'c')
  put(EYES[eyes])
  put(BEAK[beak])
  return grid.map((r) => r.join(''))
}

// What Polly looks like in each mood
export const MOODS = {
  idle: { eyes: 'open', crest: 'up' },
  asking: { eyes: 'open', crest: 'up', beak: 'open' },
  thinking: { eyes: 'closed', crest: 'up' },
  happy: { eyes: 'happy', crest: 'up' },
  worried: { eyes: 'open', crest: 'flat' },
  sleepy: { eyes: 'closed', crest: 'flat' },
}

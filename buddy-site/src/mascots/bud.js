// BUD, the face of Buddy: a lopsided acid-lime blob with one stubby arm up,
// mismatched eye heights and a single buck tooth.
//
// The body is drawn as a silhouette (row spans); the outline, rim shading and
// highlight are worked out from it, so the shape can be tweaked in one place.

export const PALETTE = {
  o: '#20231f', // outline
  l: '#c5f36a', // acid lime
  d: '#94c445', // shade
  h: '#ecffc4', // shine
  k: '#111311', // eyes, mouth
  w: '#ffffff', // tooth
}

export const W = 20
export const H = 16

// [x0, x1] inclusive, per row
const SPANS = [
  [[10, 13]],
  [[8, 14]],
  [[7, 15]],
  [[2, 4], [7, 16]], // the stubby arm starts on the left
  [[1, 17]],
  [[1, 17]],
  [[1, 18]],
  [[2, 18]],
  [[2, 18]],
  [[2, 18]],
  [[1, 18]],
  [[1, 17]],
  [[2, 17]],
  [[3, 16]],
  [[4, 14]],
  [[5, 6], [12, 13]], // two little feet
]

const inShape = (x, y) => (SPANS[y] ?? []).some(([a, b]) => x >= a && x <= b)
const isEdge = (x, y) => inShape(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !inShape(x + dx, y + dy))

const SHINE = [[9, 2], [10, 2], [8, 3]]
const FACE_PIXELS = {
  open: [[9, 7, 'k'], [9, 8, 'k'], [14, 6, 'k'], [14, 7, 'k']],
  blink: [[8, 8, 'k'], [9, 8, 'k'], [13, 7, 'k'], [14, 7, 'k']],
}
const MOUTH = [[10, 11, 'k'], [11, 11, 'k'], [12, 11, 'k'], [13, 10, 'k'], [11, 12, 'w']]

function body() {
  const grid = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (!inShape(x, y)) return '.'
      if (isEdge(x, y)) return 'o'
      if (isEdge(x, y + 1) || isEdge(x + 1, y)) return 'd'
      return 'l'
    }),
  )
  for (const [x, y] of SHINE) grid[y][x] = 'h'
  for (const [x, y, c] of MOUTH) grid[y][x] = c
  return grid
}

/** BUD as pixel rows, with eyes open or mid-blink. */
export function budRows(eyes = 'open') {
  const grid = body()
  for (const [x, y, c] of FACE_PIXELS[eyes]) grid[y][x] = c
  return grid.map((r) => r.join(''))
}

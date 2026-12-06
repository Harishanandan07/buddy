// Bunk Buddy's mascot: a 16×16 pixel shiba, plus its sunglasses as a separate layer
// so they can drop in, slip off, or be drawn into the app icon.

export const PALETTE = {
  o: '#3a2414', // outline
  f: '#e39a3b', // fur
  d: '#c27a26', // darker fur
  c: '#fff3dc', // cream
  p: '#f2a7a0', // inner ear
  n: '#1b120c', // nose
  k: '#111111', // shades / pupils
  h: '#ffffff', // shine
}

export const FACE = [
  '.oo..........oo.',
  '.ofo........ofo.',
  '.offo......offo.',
  '.ofpfoooooofpfo.',
  'offffffffffffffo',
  'offddffffffddffo',
  'offfcffffffcfffo',
  'offffffffffffffo',
  'offfhkffffhkfffo',
  'offfkkfccfkkfffo',
  'ofcccccnncccccfo',
  'occcccoccoccccco',
  'occccccoocccccco',
  '.o' + 'cccccccccccc' + 'o.',
  '..oo' + 'cccccccc' + 'oo..',
  '....oooooooo....',
]

export const SHADES = [
  'kkkkkkkkkkkkkkkk',
  '..khkkk..khkkk..',
  '...kkk....kkk...',
]
export const SHADES_ROW = 7 // shades sit on face rows 7–9

/** Turns pixel rows into merged horizontal runs: [{x, y, w, fill}] */
export function toRuns(rows, yOffset = 0) {
  const runs = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      let w = 1
      while (row[x + w] === ch) w++
      if (ch !== '.') runs.push({ x, y: y + yOffset, w, fill: PALETTE[ch] })
      x += w
    }
  })
  return runs
}

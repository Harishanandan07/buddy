// Generates public/icon.svg (favicon + app icon) from BUD's pixel data.
// Run: npm run icon
import { writeFileSync } from 'node:fs'
import { PALETTE, budRows } from '../src/mascots/bud.js'

const rows = budRows('open')
const rects = []
rows.forEach((row, y) => {
  let x = 0
  while (x < row.length) {
    const ch = row[x]
    let w = 1
    while (row[x + w] === ch) w++
    if (ch !== '.') rects.push(`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${PALETTE[ch]}"/>`)
    x += w
  }
})

// BUD on a charcoal tile: the lime body carries the shape even at favicon size
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="112" fill="#20231f"/>
<g transform="translate(56 84) scale(20)" shape-rendering="crispEdges">${rects.join('')}</g>
</svg>
`
writeFileSync(new URL('../public/icon.svg', import.meta.url), svg)
console.log('wrote public/icon.svg')

// Viva Buddy gets its own icon: Polly the cockatiel on a butter tile
const viva = await import('../src/viva/polly.js')
const prow = viva.parrotRows(viva.MOODS.idle)
const prects = []
prow.forEach((row, y) => {
  let x = 0
  while (x < row.length) {
    const ch = row[x]
    let w = 1
    while (row[x + w] === ch) w++
    if (ch !== '.') prects.push(`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${viva.PALETTE[ch]}"/>`)
    x += w
  }
})
writeFileSync(
  new URL('../public/viva-icon.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="112" fill="#ffe27a"/>
<g transform="translate(67 46) scale(21)" shape-rendering="crispEdges">${prects.join('')}</g>
</svg>
`,
)
console.log('wrote public/viva-icon.svg')

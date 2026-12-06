// Generates public/icon.svg (the app icon) from the same pixel art the app uses.
// Run: node scripts/make-icon.mjs
import { writeFileSync } from 'node:fs'
import { FACE, SHADES, SHADES_ROW, toRuns } from '../src/lib/doge.js'

const rects = [...toRuns(FACE), ...toRuns(SHADES, SHADES_ROW)]
  .map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="1" fill="${r.fill}"/>`)
  .join('')

// Matcha tile with a darker base band, flat like a pixel sticker.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="112" fill="#7cc98d"/>
<path d="M0 380 H512 V400 C512 461.9 461.9 512 400 512 H112 C50.1 512 0 461.9 0 400 Z" fill="#5fb072"/>
<g transform="translate(96 104) scale(20)" shape-rendering="crispEdges">${rects}</g>
</svg>
`
writeFileSync(new URL('../public/icon.svg', import.meta.url), svg)
console.log('wrote public/icon.svg')

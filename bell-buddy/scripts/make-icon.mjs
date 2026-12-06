// Generates public/icon.svg from the same pixel art the app uses.
// Run: npm run icon
import { writeFileSync } from 'node:fs'
import { FACE, YUZU, YUZU_POS, toRuns, eyeRuns } from '../src/lib/capy.js'

const rects = [...toRuns(FACE), ...eyeRuns('closed'), ...toRuns(YUZU, YUZU_POS.x, YUZU_POS.y)]
  .map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="1" fill="${r.fill}"/>`)
  .join('')

// hot-spring teal tile with a water band at the bottom
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="112" fill="#7fd0c4"/>
<g transform="translate(96 150) scale(20)" shape-rendering="crispEdges">${rects}</g>
<path d="M0 410 H512 V400 C512 461.9 461.9 512 400 512 H112 C50.1 512 0 461.9 0 400 Z" fill="#4fb6aa"/>
<path d="M0 400 H512 V412 H0 Z" fill="#4fb6aa"/>
</svg>
`
writeFileSync(new URL('../public/icon.svg', import.meta.url), svg)
console.log('wrote public/icon.svg')

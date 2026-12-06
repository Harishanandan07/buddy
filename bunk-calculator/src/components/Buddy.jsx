import { FACE, SHADES, SHADES_ROW, toRuns } from '../lib/doge'

const faceRuns = toRuns(FACE)
const shadeRuns = toRuns(SHADES, SHADES_ROW)

const Runs = ({ runs }) => runs.map((r) => <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />)
const px = (x, y, w, h, fill) => <rect key={`${x}-${y}-${w}-${h}-${fill}`} x={x} y={y} width={w} height={h} fill={fill} />

// Little reactions drawn around the head, in the same pixel grid.
const EXTRAS = {
  idle: [ // Zz
    px(17, -1, 2, 1, '#66594c'), px(18, 0, 1, 1, '#66594c'), px(17, 1, 2, 1, '#66594c'),
    px(19, -4, 3, 1, '#2b1f14'), px(21, -3, 1, 1, '#2b1f14'), px(20, -2, 1, 1, '#2b1f14'), px(19, -1, 3, 1, '#2b1f14'),
  ],
  good: [ // sparkles
    px(-3, 0, 3, 1, '#f5b800'), px(-2, -1, 1, 3, '#f5b800'),
    px(17, -3, 3, 1, '#f5b800'), px(18, -4, 1, 3, '#f5b800'),
    px(18, 3, 1, 1, '#f29a2e'), px(-2, 5, 1, 1, '#f29a2e'),
  ],
  edge: [px(18, -3, 1, 3, '#e09a00'), px(18, 1, 1, 1, '#e09a00')], // "!"
  bad: [ // sweat drop
    px(17, 1, 1, 1, '#74e4ff'), px(16, 2, 3, 1, '#74e4ff'), px(16, 3, 3, 1, '#2a9be6'),
    px(17, 4, 1, 1, '#0c71c6'), px(16, 2, 1, 1, '#ffffff'),
  ],
}

export default function Buddy({ mood }) {
  const wearsShades = mood !== 'bad'
  return (
    <div className={`buddy ${mood}`} key={mood} aria-hidden="true">
      <svg viewBox="-4 -5 26 23" shapeRendering="crispEdges">
        <rect x="2" y="16.4" width="12" height="1" fill="rgba(43,31,20,.18)" />
        <Runs runs={faceRuns} />
        {wearsShades && (
          <g className="shades">
            <Runs runs={shadeRuns} />
          </g>
        )}
        {EXTRAS[mood]}
      </svg>
    </div>
  )
}

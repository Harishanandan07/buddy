import { FACE, YUZU, YUZU_POS, toRuns, eyeRuns } from '../lib/capy'

const faceRuns = toRuns(FACE)
const yuzuRuns = toRuns(YUZU, YUZU_POS.x, YUZU_POS.y)

const Runs = ({ runs }) => runs.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />)
const px = (x, y, w, h, fill) => <rect key={`${x}-${y}-${w}-${h}-${fill}`} x={x} y={y} width={w} height={h} fill={fill} />

const ZZ = [
  px(17, 0, 2, 1, '#4a6b66'), px(18, 1, 1, 1, '#4a6b66'), px(17, 2, 2, 1, '#4a6b66'),
  px(19, -4, 3, 1, '#3b2616'), px(21, -3, 1, 1, '#3b2616'), px(20, -2, 1, 1, '#3b2616'), px(19, -1, 3, 1, '#3b2616'),
]
const SWEAT = [
  px(16, 2, 1, 1, '#9fe3f0'), px(15, 3, 3, 1, '#9fe3f0'), px(15, 4, 3, 1, '#3fa9c4'), px(16, 5, 1, 1, '#2b8aa3'), px(15, 3, 1, 1, '#ffffff'),
]
const QUESTION = [
  px(17, -4, 3, 1, '#3b2616'), px(19, -3, 1, 2, '#3b2616'), px(18, -1, 1, 1, '#3b2616'), px(18, 1, 1, 1, '#3b2616'),
]
// hot-spring water for "done for the day"
const WATER = [
  <rect key="w1" x="-3" y="10" width="22" height="5" fill="rgba(79,182,170,.78)" />,
  px(-3, 9, 4, 1, 'rgba(79,182,170,.78)'), px(5, 9, 6, 1, 'rgba(79,182,170,.78)'), px(15, 9, 4, 1, 'rgba(79,182,170,.78)'),
  px(-1, 11, 3, 1, 'rgba(255,255,255,.6)'), px(13, 12, 3, 1, 'rgba(255,255,255,.6)'),
  px(1, 6, 1, 2, 'rgba(255,255,255,.7)'), px(2, 4, 1, 2, 'rgba(255,255,255,.5)'), // steam
  px(14, 5, 1, 2, 'rgba(255,255,255,.7)'), px(15, 3, 1, 2, 'rgba(255,255,255,.5)'),
]

const MOODS = {
  chill: { eyes: 'closed', yuzu: 'head' },
  soon: { eyes: 'peek', yuzu: 'head' },
  hurry: { eyes: 'open', yuzu: 'fallen', extras: SWEAT },
  class: { eyes: 'open', yuzu: 'head' },
  done: { eyes: 'closed', yuzu: 'head', extras: ZZ, water: true },
  none: { eyes: 'closed', yuzu: 'head', extras: ZZ },
  empty: { eyes: 'peek', yuzu: 'head', extras: QUESTION },
}

export default function Capy({ mood }) {
  const m = MOODS[mood] ?? MOODS.chill
  return (
    <div className={`capy ${mood}`} key={mood} aria-hidden="true">
      <svg viewBox="-4 -6 26 22" shapeRendering="crispEdges">
        {!m.water && <rect x="2" y="14.4" width="12" height="1" fill="rgba(59,38,22,.18)" />}
        <Runs runs={faceRuns} />
        <Runs runs={eyeRuns(m.eyes)} />
        <g className={`yuzu ${m.yuzu}`}>
          <Runs runs={yuzuRuns} />
        </g>
        {m.water && WATER}
        {m.extras}
      </svg>
    </div>
  )
}

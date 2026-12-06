import { FACE, toRuns, eyeRuns, envelopeRuns } from '../lib/pigeon'

const faceRuns = toRuns(FACE)

const Runs = ({ runs }) => runs.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />)
const px = (x, y, w, h, fill, className) => (
  <rect key={`${x}-${y}-${w}-${h}-${fill}`} x={x} y={y} width={w} height={h} fill={fill} className={className} />
)

const INK = '#29263a'
const RED = '#e0473a'
const GOLD = '#f5b800'

const QUESTION = [px(17, -4, 3, 1, INK), px(19, -3, 1, 2, INK), px(18, -1, 1, 1, INK), px(18, 1, 1, 1, INK)]
const DOTS = [px(16, 0, 1, 1, INK, 'dot d1'), px(18, 0, 1, 1, INK, 'dot d2'), px(20, 0, 1, 1, INK, 'dot d3')]
const sparkle = (x, y) => [px(x, y - 1, 1, 3, GOLD), px(x - 1, y, 3, 1, GOLD)]
const SPARKLES = [...sparkle(18, -2), ...sparkle(-2, 1), ...sparkle(16, -5)]
const heart = (x, y) => [px(x, y, 1, 1, RED), px(x + 2, y, 1, 1, RED), px(x, y + 1, 3, 1, RED), px(x + 1, y + 2, 1, 1, RED)]
const HEARTS = [...heart(17, -4), ...heart(-4, -1)]
const BANG = [px(18, -4, 1, 3, RED), px(18, 0, 1, 1, RED)]

const MOODS = {
  idle: { eyes: 'open', extras: QUESTION },
  writing: { eyes: 'open', envelope: 'blank', extras: DOTS },
  ready: { eyes: 'open', envelope: 'sealed', extras: SPARKLES },
  sent: { eyes: 'happy', envelope: 'sealed', fly: true, extras: HEARTS },
  oops: { eyes: 'open', envelope: 'blank', extras: BANG },
}

/** Just the bird with a sealed letter, for the stamp on the paper. */
export function PigeonMini() {
  return (
    <svg viewBox="-1 -1 18 16" shapeRendering="crispEdges" aria-hidden="true">
      <Runs runs={faceRuns} />
      <Runs runs={eyeRuns('open')} />
      <Runs runs={envelopeRuns('sealed')} />
    </svg>
  )
}

export default function Pigeon({ mood, size }) {
  const m = MOODS[mood] ?? MOODS.idle
  return (
    <div className={`pigeon ${mood}`} key={mood} aria-hidden="true">
      <svg viewBox="-5 -6 26 22" width={size} shapeRendering="crispEdges">
        <rect x="2" y="14.4" width="12" height="1" fill="rgba(41,38,58,.18)" />
        <g className="bird">
          <Runs runs={faceRuns} />
          <Runs runs={eyeRuns(m.eyes)} />
          {m.envelope && (
            <g className={m.fly ? 'letter fly' : 'letter'}>
              <Runs runs={envelopeRuns(m.envelope)} />
            </g>
          )}
        </g>
        {m.extras}
      </svg>
    </div>
  )
}

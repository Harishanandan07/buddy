import { useEffect, useMemo, useState } from 'react'
import { PixelSvg, Runs, toRuns } from '../components/Pixel'
import { H, MOODS, PALETTE, W, parrotRows } from './polly'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// a ticking flag: blinks now and then, or flaps the beak while talking
function useTick(on, open, shut) {
  const [flag, setFlag] = useState(false)
  useEffect(() => {
    if (!on || reduced()) return
    let t
    const loop = () => {
      t = setTimeout(() => {
        setFlag(true)
        t = setTimeout(() => {
          setFlag(false)
          loop()
        }, shut())
      }, open())
    }
    loop()
    return () => clearTimeout(t)
  }, [on, open, shut])
  return flag
}

const blinkGap = () => 2400 + Math.random() * 2600
const blinkLen = () => 130
const talkGap = () => 160 + Math.random() * 140
const talkLen = () => 150

/**
 * Polly the cockatiel. mood: idle | asking | thinking | happy | worried | sleepy.
 * While "asking", the beak flaps a few times (again whenever talkKey changes);
 * the crest shows the mood.
 */
export default function Parrot({ mood = 'idle', className = '', title, talkKey }) {
  const base = MOODS[mood] ?? MOODS.idle
  const canBlink = base.eyes === 'open'
  const blink = useTick(canBlink, blinkGap, blinkLen)
  const [talking, setTalking] = useState(mood === 'asking')
  useEffect(() => {
    if (mood !== 'asking') return setTalking(false)
    setTalking(true)
    const t = setTimeout(() => setTalking(false), 1400)
    return () => clearTimeout(t)
  }, [mood, talkKey])
  const flap = useTick(talking, talkGap, talkLen)

  const look = { ...base, eyes: blink ? 'closed' : base.eyes, beak: mood === 'asking' && talking && !flap ? 'open' : 'shut' }
  const key = `${look.eyes}-${look.crest}-${look.beak}`
  const runs = useMemo(() => toRuns(parrotRows(look), PALETTE), [key]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <PixelSvg viewBox={`-1 -1 ${W + 2} ${H + 2}`} className={`parrot mood-${mood} ${className}`} title={title}>
      <rect x="2" y={H - 0.3} width="14" height="1" fill="rgba(32,35,31,.12)" />
      <g className="parrot-body">
        <Runs runs={runs} />
      </g>
      {mood === 'worried' && <path className="sweat" d="M17 5h1v1h1v2h-1v1h-1v-1h-1v-2h1z" fill="#7cc6ee" />}
      {mood === 'happy' && (
        <g className="sparks" fill="#ff7a3a">
          <rect x="16" y="3" width="1" height="1" />
          <rect x="17" y="1" width="1" height="1" />
          <rect x="15" y="0" width="1" height="1" />
        </g>
      )}
    </PixelSvg>
  )
}

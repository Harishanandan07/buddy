import { useEffect, useState } from 'react'
import { H, PALETTE, W, budRows } from '../mascots/bud'
import { PixelSvg, Runs, toRuns } from './Pixel'

const OPEN = toRuns(budRows('open'), PALETTE)
const BLINK = toRuns(budRows('blink'), PALETTE)

// blink every few seconds, unless the visitor prefers less motion
function useBlink(enabled) {
  const [shut, setShut] = useState(false)
  useEffect(() => {
    if (!enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let t
    const loop = () => {
      t = setTimeout(() => {
        setShut(true)
        t = setTimeout(() => {
          setShut(false)
          loop()
        }, 140)
      }, 2600 + Math.random() * 2600)
    }
    loop()
    return () => clearTimeout(t)
  }, [enabled])
  return shut
}

/** BUD, the Buddy mascot. */
export default function Bud({ className = '', blink = true, eyes, title, shadow = true }) {
  const shut = useBlink(blink && !eyes)
  const runs = (eyes ?? (shut ? 'blink' : 'open')) === 'blink' ? BLINK : OPEN
  return (
    <PixelSvg viewBox={`-1 -1 ${W + 2} ${H + 2}`} className={`bud ${className}`} title={title}>
      {shadow && <rect x="3" y={H - 0.2} width="13" height="1" fill="rgba(32,35,31,.1)" />}
      <g className="bud-body">
        <Runs runs={runs} />
      </g>
    </PixelSvg>
  )
}

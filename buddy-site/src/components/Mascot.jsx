// The child Buddies' mascots, drawn from the same pixel data their apps use.
import * as doge from '../mascots/doge'
import * as capy from '../mascots/capy'
import * as pigeon from '../mascots/pigeon'
import * as parrot from '../viva/polly'
import { PixelSvg, Runs, toRuns } from './Pixel'

const ART = {
  doge: { viewBox: '-1 -1 18 18', runs: [...doge.toRuns(doge.FACE), ...doge.toRuns(doge.SHADES, doge.SHADES_ROW)] },
  capy: {
    viewBox: '-1 -5 18 20',
    runs: [...capy.toRuns(capy.FACE), ...capy.eyeRuns('closed'), ...capy.toRuns(capy.YUZU, capy.YUZU_POS.x, capy.YUZU_POS.y)],
  },
  pigeon: { viewBox: '-1 -1 18 16', runs: [...pigeon.toRuns(pigeon.FACE), ...pigeon.eyeRuns('open'), ...pigeon.envelopeRuns('sealed')] },
  parrot: { viewBox: '-1 -1 20 22', runs: toRuns(parrot.parrotRows(parrot.MOODS.idle), parrot.PALETTE) },
}

// a sealed crate with a question mark: the animal is still a secret
const CRATE_PALETTE = { o: '#20231f', b: '#d8d9d2', s: '#c4c6bd', q: '#20231f' }
const CRATE = [
  'oooooooooooooo',
  'obbbbbbbbbbbbo',
  'obsbbbbbbbbsbo',
  'obbbbqqqqbbbbo',
  'obbbqqbbqqbbbo',
  'obbbbbbbqqbbbo',
  'obbbbbbqqbbbbo',
  'obbbbbqqbbbbbo',
  'obbbbbqqbbbbbo',
  'obbbbbbbbbbbbo',
  'obbbbbqqbbbbbo',
  'obsbbbbbbbbsbo',
  'obbbbbbbbbbbbo',
  'oooooooooooooo',
]
ART.soon = { viewBox: '-2 -2 18 18', runs: toRuns(CRATE, CRATE_PALETTE) }

export default function Mascot({ kind, className = '', title }) {
  const art = ART[kind] ?? ART.soon
  return (
    <PixelSvg viewBox={art.viewBox} className={`mascot ${className}`} title={title}>
      <Runs runs={art.runs} />
    </PixelSvg>
  )
}

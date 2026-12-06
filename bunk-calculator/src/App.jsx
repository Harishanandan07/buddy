import { useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import { status } from './lib/attendance'
import Buddy from './components/Buddy'

const PRESETS = [65, 75, 80, 85]

function NumberField({ id, label, hint, value, onChange }) {
  const set = (v) => onChange(Math.max(0, Math.min(999, v)))
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} <span className="hint">{hint}</span>
      </label>
      <div className="stepper">
        <button type="button" onClick={() => set(value - 1)} aria-label={`${label}: minus one`} disabled={value <= 0}>−</button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min="0"
          max="999"
          value={value === 0 ? '' : value}
          placeholder="0"
          onChange={(e) => set(Math.floor(Number(e.target.value) || 0))}
          onFocus={(e) => e.target.select()}
        />
        <button type="button" onClick={() => set(value + 1)} aria-label={`${label}: plus one`}>+</button>
      </div>
    </div>
  )
}

/** Works out what the doge says. */
function verdict(attended, held, required) {
  if (held === 0) {
    return { mood: 'idle', badge: 'Waiting', lead: 'Tell me your numbers', note: "Fill in your classes above and I'll do the maths." }
  }
  if (attended > held) {
    return { mood: 'edge', badge: 'Hmm', lead: 'Check your numbers', note: "Classes attended can't be more than classes held." }
  }
  const s = status(attended, held, required)
  const pct = s.percentage
  const classes = (n) => (n === 1 ? 'class' : 'classes')

  if (s.safe && s.canSkip > 0) {
    return { mood: 'good', badge: 'Eligible', lead: 'You can skip', number: s.canSkip, unit: classes(s.canSkip), note: `and still stay at ${required}% or above.`, pct }
  }
  if (s.safe) {
    return { mood: 'edge', badge: 'On the limit', lead: "Don't skip the next class", number: 0, unit: 'to spare', note: `One more skip puts you below ${required}%.`, pct }
  }
  if (s.mustAttend === Infinity) {
    return { mood: 'bad', badge: 'Shortage', lead: `${required}% is out of reach now`, note: 'Talk to your class advisor or HOD.', pct }
  }
  return { mood: 'bad', badge: 'Shortage', lead: 'You need to attend', number: s.mustAttend, unit: classes(s.mustAttend), note: `in a row, without skipping, to get back to ${required}%.`, pct }
}

function Meter({ pct, required }) {
  return (
    <div className="meter">
      <div className="meter-track" role="img" aria-label={`${pct.toFixed(1)}% now, ${required}% needed`}>
        <div className="meter-fill" style={{ width: `${Math.min(100, pct)}%` }} />
        <div className="meter-line" style={{ left: `${required}%` }} />
      </div>
      <div className="meter-labels">
        <span>You: <b>{pct.toFixed(1)}%</b></span>
        <span>Needed: <b>{required}%</b></span>
      </div>
    </div>
  )
}

export default function App() {
  const [attended, setAttended] = useLocalStorage('bunk.attended', 0)
  const [held, setHeld] = useLocalStorage('bunk.held', 0)
  const [required, setRequired] = useLocalStorage('bunk.required', 75)
  const [lastMark, setLastMark] = useState(null) // { kind, prev: {attended, held} }

  const v = verdict(attended, held, required)

  function markToday(kind) {
    setLastMark({ kind, prev: { attended, held } })
    if (kind === 'attended') setAttended(attended + 1)
    setHeld(held + 1)
  }
  function undoMark() {
    if (!lastMark) return
    setAttended(lastMark.prev.attended)
    setHeld(lastMark.prev.held)
    setLastMark(null)
  }
  function editNumbers(setter) {
    return (value) => { setLastMark(null); setter(value) }
  }
  function startOver() {
    if (confirm('Clear your numbers and start over?')) {
      setAttended(0)
      setHeld(0)
      setLastMark(null)
    }
  }

  return (
    <main className="wrap">
      <header className="head">
        <h1 className="logo">
          <img src="/icon.svg" alt="" width="52" height="52" />
          Bunk Buddy
        </h1>
        <p>Find out how many classes you can skip.</p>
      </header>

      <section className="panel">
        <NumberField id="attended" label="Classes you attended" hint="so far" value={attended} onChange={editNumbers(setAttended)} />
        <NumberField id="held" label="Total classes held" hint="so far" value={held} onChange={editNumbers(setHeld)} />

        <fieldset className="required">
          <legend>Attendance your college needs</legend>
          <div className="chips">
            {PRESETS.map((p) => (
              <button key={p} type="button" className="chip" aria-pressed={required === p} onClick={() => setRequired(p)}>
                {p}%
              </button>
            ))}
          </div>
        </fieldset>

        <div className={`answer ${v.mood}`} aria-live="polite">
          <Buddy mood={v.mood} />
          <div className="bubble">
            <span className="badge">{v.badge}</span>
            <p className="lead">{v.lead}</p>
            {v.number !== undefined && (
              <p className="number">
                {v.number} <span>{v.unit}</span>
              </p>
            )}
            <p className="note">{v.note}</p>
            {v.pct !== undefined && <Meter pct={v.pct} required={required} />}
          </div>
        </div>

        <div className="today">
          <p className="today-label">After today's class, tap one:</p>
          <div className="today-buttons">
            <button type="button" className="btn go" onClick={() => markToday('attended')}>I attended</button>
            <button type="button" className="btn" onClick={() => markToday('skipped')}>I skipped</button>
          </div>
          <p className="marked" aria-live="polite">
            {lastMark && (
              <>
                Marked as {lastMark.kind}.{' '}
                <button type="button" className="link" onClick={undoMark}>Undo</button>
              </>
            )}
          </p>
        </div>
      </section>

      <footer className="foot">
        <span>Saved on this device only.</span>
        <button type="button" className="link" onClick={startOver}>Start over</button>
      </footer>
    </main>
  )
}

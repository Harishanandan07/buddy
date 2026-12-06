// Rapid Fire: quick questions against a timer, with the answer shown straight
// away. Built-in experiments use the hand-written bank (no AI needed); other
// experiments and lab manuals get AI-written questions.
import { useEffect, useRef, useState } from 'react'
import { Link } from '../../router'
import { askAi, useAiStatus } from '../ai'
import { pickCards } from '../bank'
import { selectContext } from '../pdf'
import { KEYS, newId, saveSession, useSettings, useStored } from '../store'
import { Choice, ErrorBox, Head, NeedTopic, Perch, Thinking, TopicLine, useVivaTitle } from '../ui'

const COUNTS = [5, 10, 15, 20].map((n) => [n, String(n)])
const SECONDS = [
  [20, '20 s'],
  [30, '30 s'],
  [45, '45 s'],
]

// remounted (by key) for every question, so it always starts full
function Timer({ seconds, running, onEnd }) {
  const [left, setLeft] = useState(seconds)
  const ended = useRef(onEnd)
  ended.current = onEnd
  useEffect(() => {
    if (!running) return
    if (left <= 0) return ended.current()
    const t = setTimeout(() => setLeft((x) => x - 1), 1000)
    return () => clearTimeout(t)
  }, [left, running])
  return (
    <div className={`timer ${left <= 5 ? 'low' : ''}`} role="timer" aria-label={`${left} seconds left`}>
      <i style={{ width: `${(100 * left) / seconds}%` }} />
      <span>{left}s</span>
    </div>
  )
}

export default function Rapid() {
  useVivaTitle('Rapid Fire')
  const [topic] = useStored(KEYS.topic)
  const [doc] = useStored(KEYS.doc)
  const [settings, setSettings] = useSettings()
  const ai = useAiStatus()
  const [round, setRound] = useState(null) // {cards, i, shown, timedOut, marks, source}
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [savedId, setSavedId] = useState(null)

  if (!topic) return <NeedTopic doing="start a Rapid Fire round" />
  const builtIn = !!topic.expId

  const begin = async (cards, source) => {
    setSavedId(null)
    setRound({ cards, i: 0, shown: false, timedOut: false, marks: [], source })
  }

  const start = async () => {
    setError(null)
    if (builtIn) return begin(pickCards(topic.subjectId, topic.expId, settings.rapidCount), 'bank')
    setBusy(true)
    try {
      const context = topic.manual && doc?.text ? selectContext(doc.text, '', 50000) : ''
      const res = await askAi('questions', { subject: topic.subject, experiment: topic.experiment, count: settings.rapidCount, context })
      if (!res.questions?.length) throw new Error(res.missing || 'Polly could not write questions for this. Try another experiment.')
      begin(res.questions.map((q) => ({ q: q.q, a: q.a })), 'ai')
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  // ---------- finished ----------
  if (round && round.i >= round.cards.length) {
    const got = round.marks.filter(Boolean).length
    const missed = round.cards.filter((_, i) => !round.marks[i])
    const pct = Math.round((100 * got) / round.cards.length)
    return (
      <div className="vwrap page narrow">
        <Perch mood={pct >= 70 ? 'happy' : pct >= 40 ? 'idle' : 'worried'} size="md">
          <p className="bubble-q">
            {got} of {round.cards.length}. {pct >= 70 ? 'Nicely done!' : pct >= 40 ? 'Getting there.' : "Let's go over these again."}
          </p>
        </Perch>
        {missed.length > 0 && (
          <div className="card">
            <h2>Go over these</h2>
            <ul className="qa-list">
              {missed.map((c) => (
                <li key={c.q}>
                  <strong>{c.q}</strong>
                  <p>{c.a}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="row">
          {missed.length > 0 && (
            <button type="button" className="vbtn accent" onClick={() => begin(missed, round.source)}>
              Try the {missed.length} I missed
            </button>
          )}
          <button type="button" className="vbtn" onClick={() => setRound(null)}>
            New round
          </button>
          {savedId && (
            <Link to={`/viva/report/${savedId}`} className="vbtn ghost">
              Open in history
            </Link>
          )}
        </div>
      </div>
    )
  }

  // ---------- one question ----------
  if (round) {
    const card = round.cards[round.i]
    const reveal = (timedOut = false) => setRound({ ...round, shown: true, timedOut })
    const mark = (gotIt) => {
      const marks = [...round.marks, gotIt]
      const nextI = round.i + 1
      if (nextI >= round.cards.length) {
        const id = newId()
        saveSession({
          id,
          mode: 'rapid',
          subject: topic.subject,
          experiment: topic.experiment,
          source: round.source,
          date: new Date().toISOString(),
          turns: round.cards.map((c, i) => ({ q: c.q, a: c.a, got: marks[i] })),
        })
        setSavedId(id)
      }
      setRound({ ...round, marks, i: nextI, shown: false, timedOut: false })
    }
    return (
      <div className="vwrap page narrow rapid-run">
        <div className="run-top">
          <span>
            {round.i + 1} / {round.cards.length}
          </span>
          <button type="button" className="linkish" onClick={() => confirm('Stop this round? It will not be saved.') && setRound(null)}>
            Stop
          </button>
        </div>
        {settings.timer && <Timer key={round.i} seconds={settings.seconds} running={!round.shown} onEnd={() => reveal(true)} />}
        <div className={`flash ${round.shown ? 'open' : ''}`}>
          {card.exp && <span className="bubble-meta">{card.exp}</span>}
          <p className="flash-q">{card.q}</p>
          {round.shown && (
            <div className="flash-a">
              {round.timedOut && <span className="timeout">Time&apos;s up</span>}
              <p>{card.a}</p>
            </div>
          )}
        </div>
        {round.shown ? (
          <div className="row two">
            <button type="button" className="vbtn good big" onClick={() => mark(true)}>
              I knew it
            </button>
            <button type="button" className="vbtn big" onClick={() => mark(false)}>
              I missed it
            </button>
          </div>
        ) : (
          <button type="button" className="vbtn accent big wide" onClick={() => reveal(false)}>
            Show answer
          </button>
        )}
        <p className="fine center">Answer in your head or out loud, then check. Be honest with your marks.</p>
      </div>
    )
  }

  // ---------- setup ----------
  const needsAi = !builtIn
  return (
    <div className="vwrap page narrow">
      <Head title="Rapid Fire" sub="Quick questions, one after another. Say the answer, then check it." />
      <TopicLine topic={topic} />
      <div className="card setup">
        <Choice name="count" label="How many questions?" value={settings.rapidCount} options={COUNTS} onChange={(rapidCount) => setSettings({ rapidCount })} />
        <label className="check">
          <input type="checkbox" checked={settings.timer} onChange={(e) => setSettings({ timer: e.target.checked })} />
          <span>Use a timer</span>
        </label>
        {settings.timer && <Choice name="secs" label="Time per question" value={settings.seconds} options={SECONDS} onChange={(seconds) => setSettings({ seconds })} />}
        <p className="fine">
          {builtIn
            ? 'Uses hand-written questions for this experiment. No AI needed.'
            : topic.manual
              ? 'The AI writes questions from your lab manual.'
              : 'This experiment is not in the built-in list, so the AI writes the questions.'}
        </p>
        <ErrorBox error={error} onRetry={start} />
        {needsAi && (ai.state === 'off' || ai.state === 'unreachable') ? (
          <p className="v-error">
            The AI isn&apos;t available, so Rapid Fire only works for the built-in experiments right now. <Link to="/viva/subjects">Pick one</Link>.
          </p>
        ) : busy ? (
          <Thinking text="Polly is writing your questions" />
        ) : (
          <button type="button" className="vbtn accent big" onClick={start}>
            Start
          </button>
        )}
      </div>
    </div>
  )
}

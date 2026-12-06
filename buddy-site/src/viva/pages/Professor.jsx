// Professor Mode: an AI mock viva. One question at a time, a grade for each
// answer, follow-ups on weak answers, then a report.
import { useRef, useState } from 'react'
import { Link, navigate } from '../../router'
import { askAi } from '../ai'
import { selectContext } from '../pdf'
import { KEYS, newId, saveSession, useSettings, useStored } from '../store'
import { AiGate, Choice, ErrorBox, Head, NeedTopic, Perch, Thinking, TopicLine, VERDICT, useVivaTitle } from '../ui'

const LEVELS = [
  ['easy', 'Easy'],
  ['normal', 'Normal'],
  ['tough', 'Tough'],
]
const COUNTS = [
  [3, '3'],
  [5, '5'],
  [10, '10'],
]

function manualContext(live, doc) {
  return live.useManual && doc?.text ? selectContext(doc.text, `${live.experiment} ${live.aim ?? ''}`, 24000) : ''
}

const payload = (live, turns, doc) => ({
  subject: live.subject,
  experiment: live.experiment,
  aim: live.aim,
  level: live.level,
  total: live.total,
  context: manualContext(live, doc),
  turns: turns.map((t) => ({ q: t.q, a: t.a ?? '', answered: !!t.answered })),
})

function Setup({ topic, doc, onStart, busy, error }) {
  const [settings, setSettings] = useSettings()
  const [useManual, setUseManual] = useState(!!topic.manual)
  return (
    <div className="vwrap page narrow">
      <Head title="Professor Mode" sub="A mock viva with Polly as your examiner. Answer each question as you would out loud." />
      <TopicLine topic={topic} />
      <div className="card setup">
        <Choice name="level" label="How strict?" value={settings.level} options={LEVELS} onChange={(level) => setSettings({ level })} />
        <Choice name="total" label="How many questions?" value={settings.total} options={COUNTS} onChange={(total) => setSettings({ total })} />
        {doc && (
          <label className="check">
            <input type="checkbox" checked={useManual} onChange={(e) => setUseManual(e.target.checked)} />
            <span>
              Ask from my lab manual <small>({doc.name})</small>
            </span>
          </label>
        )}
        <ErrorBox error={error} />
        {busy ? (
          <Thinking text="Polly is getting the first question ready" />
        ) : (
          <button type="button" className="vbtn accent big" onClick={() => onStart({ level: settings.level, total: settings.total, useManual })}>
            Start the viva
          </button>
        )}
      </div>
    </div>
  )
}

function Feedback({ turn }) {
  const v = VERDICT[turn.verdict] ?? VERDICT.partly
  return (
    <div className="feedback">
      <div className="fb-top">
        <span className={`verdict ${v.cls}`}>{v.label}</span>
        <span className="fb-score">{turn.score}/10</span>
      </div>
      {turn.feedback && <p>{turn.feedback}</p>}
      {turn.ideal && (
        <div className="ideal">
          <strong>A topper would say</strong>
          <p>{turn.ideal}</p>
        </div>
      )}
    </div>
  )
}

export default function Professor() {
  useVivaTitle('Professor Mode')
  const [topic] = useStored(KEYS.topic)
  const [live, setLive] = useStored(KEYS.live)
  const [doc] = useStored(KEYS.doc)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [answer, setAnswer] = useState('')
  const [formErr, setFormErr] = useState('')
  const lastCall = useRef(null)

  const run = async (fn) => {
    lastCall.current = fn
    setBusy(true)
    setError(null)
    try {
      await fn()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  const start = (opts) =>
    run(async () => {
      const draft = {
        id: newId(),
        subject: topic.subject,
        experiment: topic.experiment,
        aim: topic.aim ?? '',
        level: opts.level,
        total: opts.total,
        useManual: opts.useManual,
        turns: [],
        pending: null,
      }
      const res = await askAi('professor', payload(draft, [], doc))
      if (!res.nextQuestion) throw new Error('Polly could not think of a question. Try again.')
      setLive({ ...draft, turns: [{ q: res.nextQuestion, kind: res.nextKind }] })
    })

  const grade = (turns) =>
    run(async () => {
      const res = await askAi('professor', payload(live, turns, doc))
      const i = turns.length - 1
      const t = turns[i]
      const verdict = res.verdict === 'none' ? (t.a ? 'partly' : 'skipped') : res.verdict
      const graded = turns.map((x, j) => (j === i ? { ...x, verdict, score: res.score, feedback: res.feedback, ideal: res.ideal } : x))
      const more = res.nextQuestion && turns.length < live.total
      setLive({ ...live, turns: graded, pending: more ? { q: res.nextQuestion, kind: res.nextKind } : null })
    })

  const submit = (e, skip = false) => {
    e?.preventDefault()
    const a = skip ? '' : answer.trim()
    if (!skip && !a) return setFormErr('Type your answer first, or tap "I don\'t know".')
    setFormErr('')
    const turns = live.turns.map((t, i) => (i === live.turns.length - 1 ? { ...t, a, answered: true } : t))
    setLive({ ...live, turns })
    setAnswer('')
    grade(turns)
  }

  const next = () => setLive({ ...live, turns: [...live.turns, { q: live.pending.q, kind: live.pending.kind }], pending: null })

  const finish = () => {
    const done = live.turns.filter((t) => t.verdict)
    setLive(null)
    if (!done.length) return navigate('/viva/app')
    saveSession({
      id: live.id,
      mode: 'professor',
      subject: live.subject,
      experiment: live.experiment,
      level: live.level,
      total: live.total,
      manual: !!live.useManual,
      date: new Date().toISOString(),
      turns: done.map(({ q, kind, a, verdict, score, feedback, ideal }) => ({ q, kind, a, verdict, score, feedback, ideal })),
    })
    navigate(`/viva/report/${live.id}`)
  }

  const quit = () => {
    if (confirm('End the viva now? The questions you already answered are saved to your history.')) finish()
  }

  if (!live && !topic) return <NeedTopic doing="start your mock viva" />

  return (
    <AiGate what="Professor Mode" page="Professor Mode">
      {!live ? (
        <Setup topic={topic} doc={doc} onStart={start} busy={busy} error={error} />
      ) : (
        <Viva
          live={live}
          {...{ busy, error, answer, setAnswer, formErr, submit, next, finish, quit }}
          retry={() => lastCall.current && run(lastCall.current)}
          regrade={() => grade(live.turns)}
        />
      )}
    </AiGate>
  )
}

function Viva({ live, busy, error, answer, setAnswer, formErr, submit, next, finish, quit, retry, regrade }) {
  const n = live.turns.length
  const turn = live.turns[n - 1]
  const graded = !!turn.verdict
  const isLast = graded && !live.pending
  const mood = busy ? 'thinking' : error ? 'worried' : !graded ? 'asking' : turn.verdict === 'correct' ? 'happy' : turn.verdict === 'partly' ? 'idle' : 'worried'

  return (
    <div className="vwrap page viva-run">
      <div className="run-top">
        <div>
          <span className="topic-sub">{live.subject}</span>
          <strong>{live.experiment}</strong>
        </div>
        <button type="button" className="linkish" onClick={quit}>
          End viva
        </button>
      </div>

      <div className="progress" aria-label={`Question ${n} of ${live.total}`}>
        {Array.from({ length: live.total }, (_, i) => {
          const t = live.turns[i]
          const cls = t?.verdict ? (VERDICT[t.verdict]?.cls ?? '') : i === n - 1 ? 'now' : ''
          return <i key={i} className={cls} />
        })}
        <span>
          Question {n} of {live.total}
        </span>
      </div>

      <div className="stage">
        <Perch mood={mood} talkKey={n} size="lg" label="Polly, your examiner">
          {turn.kind === 'follow-up' && <span className="bubble-meta">Follow-up</span>}
          <p className="bubble-q">{turn.q}</p>
        </Perch>

        <div className="answer-side">
          {!turn.answered && (
            <form onSubmit={submit} noValidate>
              <label className="field">
                <span>Your answer</span>
                <textarea
                  rows={5}
                  value={answer}
                  maxLength={2000}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Answer as you would say it to the examiner"
                  aria-invalid={!!formErr}
                  autoFocus
                />
              </label>
              {formErr && <p className="field-err">{formErr}</p>}
              <div className="row">
                <button className="vbtn accent">Submit answer</button>
                <button type="button" className="vbtn ghost" onClick={(e) => submit(e, true)}>
                  I don&apos;t know
                </button>
              </div>
            </form>
          )}

          {turn.answered && (
            <div className="your-answer">
              <span>You said</span>
              <p>{turn.a || <em>Nothing. You skipped this one.</em>}</p>
            </div>
          )}

          {busy && <Thinking text="Polly is checking your answer" />}
          {!busy && <ErrorBox error={error} onRetry={retry} />}
          {turn.answered && !graded && !busy && !error && (
            <button type="button" className="vbtn accent" onClick={regrade}>
              Grade my answer
            </button>
          )}

          {graded && !busy && (
            <>
              <Feedback turn={turn} />
              {isLast ? (
                <button type="button" className="vbtn accent big" onClick={finish}>
                  See my report
                </button>
              ) : (
                <button type="button" className="vbtn accent big" onClick={next}>
                  Next question
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <p className="fine center">
        Questions and grades are written by AI (Claude) and can be wrong. Check anything surprising in your manual. <Link to="/viva/explain">Explain a topic</Link>
      </p>
    </div>
  )
}

// History and the performance report for one practice round.
import { useEffect, useRef, useState } from 'react'
import { Link } from '../../router'
import { askAi } from '../ai'
import { KEYS, sessionScore, updateSession, useStored, write } from '../store'
import { ErrorBox, Head, Perch, Thinking, VERDICT, fmtDate, useVivaTitle } from '../ui'

export function History() {
  useVivaTitle('History')
  const [sessions] = useStored(KEYS.sessions, [])
  return (
    <div className="vwrap page narrow">
      <Head title="History" sub="Every round you finished, newest first." />
      {sessions.length === 0 ? (
        <div className="empty">
          <Perch mood="sleepy" size="sm" />
          <h2>No practice yet</h2>
          <p>Finish a Professor Mode or Rapid Fire round and it shows up here with your answers.</p>
          <Link to="/viva/app" className="vbtn accent">
            Start practising
          </Link>
        </div>
      ) : (
        <>
          <ul className="recent big">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link to={`/viva/report/${s.id}`}>
                  <span>
                    <strong>{s.experiment}</strong>
                    <small>
                      {s.mode === 'rapid' ? 'Rapid Fire' : 'Professor Mode'}, {s.turns.length} questions, {fmtDate(s.date)}
                    </small>
                  </span>
                  <b>{sessionScore(s)}%</b>
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="linkish danger"
            onClick={() => confirm('Delete all your practice history? This cannot be undone.') && write(KEYS.sessions, null)}
          >
            Clear history
          </button>
        </>
      )}
    </div>
  )
}

function AiReport({ s }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const started = useRef(false)

  const make = async () => {
    setBusy(true)
    setError(null)
    try {
      const report = await askAi('report', {
        subject: s.subject,
        experiment: s.experiment,
        turns: s.turns.map(({ q, a, verdict, score }) => ({ q, a, verdict, score })),
      })
      updateSession(s.id, { report })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!s.report && !started.current) {
      started.current = true
      make()
    }
  }) // eslint-disable-line react-hooks/exhaustive-deps

  if (s.report) {
    const r = s.report
    return (
      <div className="report-ai">
        <p className="r-summary">{r.summary}</p>
        <div className="r-cols">
          {r.strengths?.length > 0 && (
            <div>
              <h3>You did well on</h3>
              <ul className="dots-list">
                {r.strengths.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
          {r.improve?.length > 0 && (
            <div>
              <h3>Work on</h3>
              <ul className="dots-list">
                {r.improve.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {r.revise?.length > 0 && (
          <div className="revise">
            <h3>Revise before the viva</h3>
            <div className="chips static">
              {r.revise.map((x) => (
                <span key={x} className="chip">
                  {x}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }
  return (
    <div className="report-ai">
      {busy && <Thinking text="Polly is writing your report" />}
      {error && (
        <>
          <ErrorBox error={error} onRetry={make} />
          <p className="fine">Your grades are saved. Only the written summary is missing.</p>
        </>
      )}
    </div>
  )
}

export function Report({ id }) {
  const [sessions] = useStored(KEYS.sessions, [])
  const s = sessions.find((x) => x.id === id)
  useVivaTitle(s ? `Report: ${s.experiment}` : 'Report not found')

  if (!s)
    return (
      <div className="vwrap page narrow">
        <Head title="That report isn't here" sub="It may have been cleared from this browser." back="/viva/history" backLabel="History" />
      </div>
    )

  const pct = sessionScore(s)
  const mood = pct >= 70 ? 'happy' : pct >= 40 ? 'idle' : 'worried'
  const rapid = s.mode === 'rapid'
  return (
    <div className="vwrap page narrow report">
      <Head title={s.experiment} sub={`${rapid ? 'Rapid Fire' : 'Professor Mode'}, ${fmtDate(s.date)}`} back="/viva/history" backLabel="History" />
      <div className="r-score">
        <Perch mood={mood} size="sm" />
        <div>
          <span className="big-num">{pct}%</span>
          <span>
            {rapid
              ? `You knew ${s.turns.filter((t) => t.got).length} of ${s.turns.length}`
              : `${s.turns.length} questions, ${s.turns.filter((t) => t.verdict === 'correct').length} fully right`}
          </span>
        </div>
      </div>

      {!rapid && <AiReport s={s} />}

      <h2 className="r-h">{rapid ? 'The questions' : 'Question by question'}</h2>
      <ol className="r-turns">
        {s.turns.map((t, i) => {
          const v = rapid ? (t.got ? { label: 'Knew it', cls: 'v-good' } : { label: 'Missed', cls: 'v-bad' }) : (VERDICT[t.verdict] ?? VERDICT.partly)
          return (
            <li key={i}>
              <div className="rt-top">
                <strong>{t.q}</strong>
                <span className={`verdict ${v.cls}`}>
                  {v.label}
                  {!rapid && ` ${t.score}/10`}
                </span>
              </div>
              {!rapid && (
                <p className="rt-you">
                  <span>You said:</span> {t.a || 'Skipped'}
                </p>
              )}
              {!rapid && t.feedback && <p>{t.feedback}</p>}
              <div className="ideal">
                <strong>{rapid ? 'Answer' : 'A topper would say'}</strong>
                <p>{rapid ? t.a : t.ideal}</p>
              </div>
            </li>
          )
        })}
      </ol>
      <div className="row">
        <Link to={rapid ? '/viva/rapid' : '/viva/professor'} className="vbtn accent">
          Practise again
        </Link>
        <Link to="/viva/app" className="vbtn">
          Back to practice
        </Link>
      </div>
    </div>
  )
}

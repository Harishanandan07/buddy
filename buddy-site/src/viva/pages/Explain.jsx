// Explain Simply: any topic in plain words, with the line to say in the viva.
import { useState } from 'react'
import { askAi } from '../ai'
import { experimentById } from '../bank'
import { KEYS, useStored } from '../store'
import { AiGate, ErrorBox, Head, Perch, Thinking, useVivaTitle } from '../ui'

export default function Explain() {
  useVivaTitle('Explain Simply')
  const [topic] = useStored(KEYS.topic)
  const [text, setText] = useState('')
  const [formErr, setFormErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [out, setOut] = useState(null)

  const exp = topic?.expId ? experimentById(topic.subjectId, topic.expId) : null
  const ideas = exp ? exp.last.definitions.map(([term]) => term) : topic ? [topic.experiment] : ['Ohm’s law', 'Deadlock', 'Normalization', 'Interference']

  const explain = async (value = text) => {
    const t = value.trim()
    if (t.length < 2) return setFormErr('Type a topic, like "stack overflow" or "Newton\'s rings".')
    setFormErr('')
    setText(t)
    setBusy(true)
    setError(null)
    setOut(null)
    try {
      const res = await askAi('explain', { topic: t, subject: topic?.subject ?? '' })
      setOut({ topic: t, ...res })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="vwrap page narrow">
      <Head title="Explain Simply" sub="Type any topic. Polly explains it in plain words, with the line to say if the examiner asks." />
      <AiGate what="Explain Simply">
        <form
          className="ask-form"
          onSubmit={(e) => {
            e.preventDefault()
            explain()
          }}
          noValidate
        >
          <label className="field">
            <span>What should Polly explain?</span>
            <input
              value={text}
              maxLength={200}
              onChange={(e) => setText(e.target.value)}
              placeholder="Belady's anomaly"
              aria-invalid={!!formErr}
            />
          </label>
          <button className="vbtn accent" disabled={busy}>
            Explain
          </button>
        </form>
        {formErr && <p className="field-err">{formErr}</p>}
        <div className="chips" aria-label="Ideas">
          {ideas.map((t) => (
            <button key={t} type="button" className="chip" onClick={() => explain(t)} disabled={busy}>
              {t}
            </button>
          ))}
        </div>

        {busy && <Thinking text="Polly is thinking of a simple way to say it" />}
        <ErrorBox error={error} onRetry={() => explain()} />

        {out && (
          <article className="explain">
            <Perch mood="happy" size="sm">
              <p className="bubble-q">{out.topic}</p>
            </Perch>
            <p className="ex-simple">{out.simple}</p>
            {out.analogy && (
              <div className="ex-box">
                <strong>Think of it like this</strong>
                <p>{out.analogy}</p>
              </div>
            )}
            {out.keyPoints?.length > 0 && (
              <>
                <h2>Remember</h2>
                <ul className="dots-list">
                  {out.keyPoints.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              </>
            )}
            {out.vivaLine && (
              <div className="ex-say">
                <strong>Say this in the viva</strong>
                <p>{out.vivaLine}</p>
              </div>
            )}
            {out.mistake && (
              <p className="ex-mistake">
                <strong>Common mistake:</strong> {out.mistake}
              </p>
            )}
            <p className="fine">Written by AI (Claude). Check it against your manual if anything looks off.</p>
          </article>
        )}
      </AiGate>
    </div>
  )
}

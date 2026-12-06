// Last Minute Mode: one screen of definitions, formulas and precautions.
import { useState } from 'react'
import { Link } from '../../router'
import { askAi, useAiStatus } from '../ai'
import { experimentById } from '../bank'
import { selectContext } from '../pdf'
import { KEYS, useStored } from '../store'
import { ErrorBox, Head, NeedTopic, Thinking, TopicLine, useVivaTitle } from '../ui'

function Sheet({ definitions, formulas, precautions, focus }) {
  return (
    <div className="sheet">
      <section>
        <h2>Definitions</h2>
        <dl className="defs">
          {definitions.map(([term, meaning]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </section>
      {formulas.length > 0 && (
        <section>
          <h2>Formulas and rules</h2>
          <ul className="formulas">
            {formulas.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h2>Precautions</h2>
        <ul className="dots-list">
          {precautions.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>
      {focus}
    </div>
  )
}

function Curated({ exp }) {
  const [open, setOpen] = useState(null)
  return (
    <>
      <p className="fine">Hand-checked notes for this experiment. No AI involved.</p>
      <Sheet
        {...exp.last}
        focus={
          <section>
            <h2>Commonly asked</h2>
            <p className="fine">Questions examiners often ask. Nobody can promise what yours will ask.</p>
            <ul className="qa-list">
              {exp.cards.slice(0, 5).map((c, i) => (
                <li key={c.q}>
                  <button type="button" className="qa-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                    {c.q}
                  </button>
                  {open === i && (
                    <div className="qa-a">
                      <p>{c.a}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        }
      />
    </>
  )
}

function AiNotes({ topic, doc }) {
  const ai = useAiStatus()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [notes, setNotes] = useState(null)
  const fromManual = topic.manual && doc?.text

  const make = async () => {
    setBusy(true)
    setError(null)
    try {
      const context = fromManual ? selectContext(doc.text, '', 50000) : ''
      setNotes(await askAi('notes', { subject: topic.subject, experiment: topic.experiment, context }))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  if (ai.state === 'off' || ai.state === 'unreachable')
    return (
      <div className="empty">
        <h2>No built-in notes for this one</h2>
        <p>
          Notes for experiments outside the built-in list are written by AI, and the AI isn&apos;t set up yet.{' '}
          <Link to="/viva/subjects">Pick a built-in experiment</Link> to get hand-checked notes.
        </p>
      </div>
    )

  if (!notes)
    return (
      <div className="card setup">
        <p>{fromManual ? 'Polly can make a one-page summary from your lab manual.' : 'This experiment is not in the built-in list. Polly can write notes for it with AI.'}</p>
        <ErrorBox error={error} onRetry={make} />
        {busy ? (
          <Thinking text="Polly is writing your notes" />
        ) : (
          <button type="button" className="vbtn accent big" onClick={make}>
            Make my notes
          </button>
        )}
      </div>
    )

  return (
    <>
      <p className="fine">{fromManual ? 'Written by AI from your lab manual only.' : 'Written by AI (Claude). Check them against your manual.'}</p>
      {notes.missing && (
        <p className="missing">
          <strong>Not in your manual:</strong> {notes.missing}
        </p>
      )}
      <Sheet
        definitions={notes.definitions.map((d) => [d.term, d.meaning])}
        formulas={notes.formulas}
        precautions={notes.precautions}
        focus={
          notes.focus?.length > 0 && (
            <section>
              <h2>Often asked about</h2>
              <ul className="dots-list">
                {notes.focus.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </section>
          )
        }
      />
    </>
  )
}

export default function LastMinute() {
  useVivaTitle('Last Minute')
  const [topic] = useStored(KEYS.topic)
  const [doc] = useStored(KEYS.doc)
  if (!topic) return <NeedTopic doing="see the notes" />
  const exp = topic.expId ? experimentById(topic.subjectId, topic.expId) : null
  return (
    <div className="vwrap page narrow">
      <Head title="Last Minute" sub="Read this once before you walk in. You know more than you think." />
      <TopicLine topic={topic} />
      {exp ? <Curated exp={exp} /> : <AiNotes key={topic.experiment} topic={topic} doc={doc} />}
      <div className="row">
        <Link to="/viva/rapid" className="vbtn">
          Quick Rapid Fire
        </Link>
        <button type="button" className="vbtn ghost" onClick={() => print()}>
          Print
        </button>
      </div>
    </div>
  )
}

// Subject selection and experiment selection.
import { useState } from 'react'
import { Link, navigate } from '../../router'
import { SUBJECTS, subjectById } from '../bank'
import { KEYS, useStored } from '../store'
import { Head, useVivaTitle } from '../ui'

function choose(setTopic, topic) {
  setTopic(topic)
  navigate('/viva/app')
}

export function Subjects() {
  useVivaTitle('Pick a subject')
  const [, setTopic] = useStored(KEYS.topic)
  const [doc] = useStored(KEYS.doc)
  const [subject, setSubject] = useState('')
  const [experiment, setExperiment] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const exp = experiment.trim()
    if (exp.length < 3) return setError('Type the experiment name, for example "Verification of Ohm\'s law".')
    choose(setTopic, { subject: subject.trim() || 'Other', experiment: exp.slice(0, 120), custom: true })
  }

  return (
    <div className="vwrap page narrow">
      <Head title="Which subject?" sub="Pick the subject, then the experiment your viva is on." />
      <ul className="pick-list">
        {SUBJECTS.map((s) => (
          <li key={s.id}>
            <Link to={`/viva/subjects/${s.id}`} className="pick-row">
              <strong>{s.name}</strong>
              <span>{s.experiments.length} experiments</span>
            </Link>
          </li>
        ))}
        {doc && (
          <li>
            <button
              type="button"
              className="pick-row manual"
              onClick={() => choose(setTopic, { subject: 'Lab manual', experiment: doc.name.replace(/\.pdf$/i, ''), manual: true, custom: true })}
            >
              <strong>Use my lab manual</strong>
              <span>{doc.name}</span>
            </button>
          </li>
        )}
      </ul>

      <form className="other card" onSubmit={submit} noValidate>
        <h2>Something else?</h2>
        <p className="muted">Type any experiment. The AI writes the questions for it.</p>
        <label className="field">
          <span>Subject (optional)</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={80} placeholder="Basic Electrical Engineering" />
        </label>
        <label className="field">
          <span>Experiment</span>
          <input
            value={experiment}
            onChange={(e) => {
              setExperiment(e.target.value)
              setError('')
            }}
            maxLength={120}
            placeholder="Verification of Ohm's law"
            aria-invalid={!!error}
            aria-describedby={error ? 'exp-err' : undefined}
          />
        </label>
        {error && (
          <p className="field-err" id="exp-err">
            {error}
          </p>
        )}
        <button className="vbtn accent">Use this experiment</button>
      </form>
    </div>
  )
}

export function Experiments({ subjectId }) {
  const s = subjectById(subjectId)
  useVivaTitle(s ? s.name : 'Not found')
  const [topic, setTopic] = useStored(KEYS.topic)
  if (!s)
    return (
      <div className="vwrap page narrow">
        <Head title="That subject isn't here" back="/viva/subjects" backLabel="Subjects" />
      </div>
    )
  return (
    <div className="vwrap page narrow">
      <Head title={s.name} sub="Which experiment?" back="/viva/subjects" backLabel="Subjects" />
      <ul className="pick-list">
        {s.experiments.map((e) => {
          const current = topic?.subjectId === s.id && topic?.expId === e.id
          return (
            <li key={e.id}>
              <button
                type="button"
                className={`pick-row exp ${current ? 'current' : ''}`}
                onClick={() => choose(setTopic, { subjectId: s.id, expId: e.id, subject: s.name, experiment: e.name, aim: e.aim })}
              >
                <strong>{e.name}</strong>
                <span>{e.aim}</span>
                {current && <em>Current</em>}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

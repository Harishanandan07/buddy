// Shared pieces of the Viva Buddy screens.
import { useEffect } from 'react'
import Bud from '../components/Bud'
import { Link, usePath } from '../router'
import { useAiStatus } from './ai'
import Parrot from './Parrot'

/** Page title and the parrot favicon while inside Viva Buddy. */
export function useVivaTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Viva Buddy` : 'Viva Buddy · Practice your lab viva'
    const icon = document.querySelector('link[rel="icon"]')
    const old = icon?.getAttribute('href')
    icon?.setAttribute('href', '/viva-icon.svg')
    return () => old && icon?.setAttribute('href', old)
  }, [title])
}

const NAV = [
  ['/viva/app', 'Practice'],
  ['/viva/history', 'History'],
  ['/viva/settings', 'Settings'],
]

export function Shell({ children }) {
  const path = usePath()
  return (
    <div className="viva">
      <a className="skip" href="#viva-main">
        Skip to content
      </a>
      <header className="v-bar">
        <div className="v-bar-in">
          <Link to="/viva" className="v-brand" aria-label="Viva Buddy home">
            <Parrot className="v-brand-bird" />
            <span>Viva Buddy</span>
          </Link>
          <nav aria-label="Viva Buddy">
            {NAV.map(([to, label]) => (
              <Link key={to} to={to} aria-current={path.startsWith(to) ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="viva-main">{children}</main>
      <footer className="v-foot">
        <Link to="/" className="v-family">
          <Bud className="v-family-bud" blink={false} shadow={false} />
          <span>Viva Buddy is part of Buddy. Little tools. Big relief.</span>
        </Link>
        <p>Your practice history stays in this browser. Questions you answer with the AI are sent to Claude to be graded.</p>
      </footer>
    </div>
  )
}

/** A heading block at the top of a screen. */
export function Head({ title, sub, back = '/viva/app', backLabel = 'Practice', children }) {
  return (
    <div className="v-head">
      {back && (
        <Link to={back} className="v-back">
          {backLabel}
        </Link>
      )}
      <h1>{title}</h1>
      {sub && <p className="v-sub">{sub}</p>}
      {children}
    </div>
  )
}

/** Polly with a speech bubble. */
export function Perch({ mood = 'idle', children, size = 'md', label, talkKey }) {
  return (
    <div className={`perch perch-${size}`}>
      <Parrot mood={mood} className="perch-bird" title={label} talkKey={talkKey} />
      {children && <div className="bubble">{children}</div>}
    </div>
  )
}

export function Thinking({ text = 'Polly is thinking' }) {
  return (
    <div className="thinking" role="status">
      <Parrot mood="thinking" className="thinking-bird" />
      <span>
        {text}
        <span className="dots" aria-hidden="true">
          <i>.</i>
          <i>.</i>
          <i>.</i>
        </span>
      </span>
    </div>
  )
}

export function ErrorBox({ error, onRetry }) {
  if (!error) return null
  return (
    <div className="v-error" role="alert">
      <p>{error.message ?? String(error)}</p>
      {onRetry && error.code !== 'not_configured' && (
        <button type="button" className="vbtn small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

/** A row of choices that behaves like radio buttons. */
export function Choice({ label, value, options, onChange, name }) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div className="choice-row">
        {options.map(([v, text]) => (
          <label key={v} className={v === value ? 'on' : ''}>
            <input type="radio" name={name} value={v} checked={v === value} onChange={() => onChange(v)} />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Shown where an AI feature lives but the AI is not set up. */
export function AiGate({ children, what = 'This part', page }) {
  const ai = useAiStatus()
  if (ai.state === 'ready' || ai.state === 'checking') return children
  const card = (
    <div className="ai-off">
      <Parrot mood="sleepy" className="ai-off-bird" />
      <div>
        <h2>{ai.state === 'off' ? "The AI isn't set up yet" : "Can't reach the AI"}</h2>
        <p>
          {what} runs on AI (Claude), which needs an API key on the server.{' '}
          {ai.state === 'unreachable' ? 'The AI server did not answer.' : /rejected/.test(ai.message ?? '') ? ai.message : ''}
        </p>
        <p className="ai-off-how">
          Site owner: add <code>ANTHROPIC_API_KEY</code> to the server environment (for local use, put it in <code>.env.local</code>), then restart.
        </p>
        <p>
          Still works without AI: <Link to="/viva/rapid">Rapid Fire</Link> and <Link to="/viva/last-minute">Last Minute</Link> with the built-in questions.
        </p>
      </div>
    </div>
  )
  if (!page) return card
  // used as a whole screen: give it the normal page frame
  return (
    <div className="vwrap page narrow">
      <Head title={page} />
      {card}
    </div>
  )
}

/** The small status pill on the dashboard. */
export function AiPill() {
  const ai = useAiStatus()
  const text = { checking: 'Checking AI', ready: 'AI ready', off: 'AI not set up', unreachable: 'AI unreachable' }[ai.state]
  return (
    <Link to="/viva/settings" className={`ai-pill ai-${ai.state}`}>
      <i aria-hidden="true" />
      {text}
    </Link>
  )
}

/** The chosen topic, with a link to change it. */
export function TopicLine({ topic }) {
  if (!topic) return null
  return (
    <div className="topic-line">
      <div>
        <span className="topic-sub">{topic.manual ? 'From your lab manual' : topic.subject}</span>
        <strong>{topic.experiment}</strong>
      </div>
      <Link to="/viva/subjects" className="vbtn small ghost">
        Change
      </Link>
    </div>
  )
}

export function NeedTopic({ doing }) {
  return (
    <div className="empty">
      <Parrot mood="idle" className="empty-bird" />
      <h2>Pick an experiment first</h2>
      <p>Tell Polly which experiment your viva is on, then {doing}.</p>
      <Link to="/viva/subjects" className="vbtn accent">
        Pick an experiment
      </Link>
    </div>
  )
}

export const VERDICT = {
  correct: { label: 'Correct', cls: 'v-good' },
  partly: { label: 'Partly right', cls: 'v-mid' },
  wrong: { label: 'Not quite', cls: 'v-bad' },
  skipped: { label: 'Skipped', cls: 'v-skip' },
}

export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

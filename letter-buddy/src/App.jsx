import { Fragment, useEffect, useRef, useState } from 'react'
import Pigeon, { PigeonMini } from './components/Pigeon'
import { useLocalStorage } from './hooks/useLocalStorage'
import {
  ADDRESS,
  OD_KINDS,
  PURPOSES,
  RECIPIENTS,
  SUGGEST,
  TYPES,
  TYPE_RECIPIENTS,
  YEARS,
  buildLetter,
  flat,
  punctuate,
  span,
  toText,
} from './lib/letters'

const ME_REQUIRED = ['name', 'reg', 'year', 'dept', 'college']
const ME_KEYS = new Set([...ME_REQUIRED, 'course', 'section', 'city'])
const YEAR_LABELS = { I: '1st year', II: '2nd year', III: '3rd year', IV: '4th year' }
const ADDRESS_LABELS = { Sir: 'Sir', Madam: 'Madam', 'Sir/Madam': 'Sir or Madam' }
const KIND_LABELS = Object.fromEntries(OD_KINDS.map((k) => [k, k[0].toUpperCase() + k.slice(1)]))
const PURPOSE_LABELS = Object.fromEntries(PURPOSES.map((p) => [p.id, p.label]))
const IDCARD_LABELS = { lost: 'I lost it', damaged: 'It got damaged' }

const filled = (v) => (typeof v === 'string' ? v.trim() !== '' : Boolean(v))
const anyFilled = (o) => Object.values(o ?? {}).some(filled)
const joinAnd = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')

function localISO(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// ?today=2026-12-06 pins the date, for trying past and future letters
function useToday() {
  const [today] = useState(() => {
    const q = new URLSearchParams(location.search).get('today') ?? ''
    return /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : localISO()
  })
  return today
}

function focusField(field) {
  const el = document.getElementById(`f-${field}`)
  if (!el) return
  el.scrollIntoView({ behavior: smooth(), block: 'center' })
  el.focus({ preventScroll: true })
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

const FLASH = {
  copied: { title: 'Copied!', note: 'Paste it into WhatsApp, an email or a document.' },
  shared: { title: 'Shared!', note: 'Your letter is on its way.' },
  printed: { title: 'Sent to print', note: 'Sign above your name before you hand it in.' },
}

/** What the pigeon says. */
function guide(mood, L, flash) {
  if (mood === 'sent') return FLASH[flash]
  if (mood === 'oops') return { title: L.error, note: 'Fix that and I will finish the letter.' }
  if (mood === 'ready') return { title: 'Your letter is ready', note: 'Read it once, then copy, share or print it.' }
  if (mood === 'idle') return { title: 'Fill in the yellow bits', note: 'Pick a letter and I will write the rest for you.' }
  const names = L.missing.map((m) => m.label)
  const list = names.length > 3 ? `${names.slice(0, 3).join(', ')} and ${names.length - 3} more` : joinAnd(names)
  return { title: names.length === 1 ? 'One thing left' : `${names.length} things left`, note: `Still needed: ${list}.` }
}

/* ---------------- form pieces ---------------- */

function TextField({ field, label, optional, value, onChange, placeholder, suggestions, multiline, wide, autoComplete }) {
  const id = `f-${field}`
  const props = {
    id,
    value: value ?? '',
    placeholder,
    autoComplete: autoComplete ?? 'off',
    onChange: (e) => onChange(e.target.value),
  }
  return (
    <div className={wide ? 'field wide' : 'field'}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="opt"> (optional)</span>}
      </label>
      {multiline ? <textarea rows={3} {...props} /> : <input type="text" {...props} />}
      {suggestions && (
        <div className="picks">
          {suggestions.map((s) => (
            <button key={s} type="button" className="pick" aria-pressed={value === s} onClick={() => onChange(s)}>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function DateField({ field, label, optional, value, onChange, min, max }) {
  const id = `f-${field}`
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {optional && <span className="opt"> (optional)</span>}
      </label>
      <input id={id} type="date" value={value ?? ''} min={min || undefined} max={max} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function Chips({ field, label, options, labels, value, onChange }) {
  return (
    <div className="field wide" role="group" aria-labelledby={`l-${field}`}>
      <span className="label" id={`l-${field}`}>
        {label}
      </span>
      <div className="chips">
        {options.map((o, i) => (
          <button
            key={o}
            id={i === 0 ? `f-${field}` : undefined}
            type="button"
            className="chip"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
          >
            {labels?.[o] ?? o}
          </button>
        ))}
      </div>
    </div>
  )
}

function Tick({ field, checked, onChange, children }) {
  return (
    <label className="tick wide">
      <input id={`f-${field}`} type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  )
}

function Dates({ d, set, error }) {
  return (
    <>
      <DateField field="start" label="First day" value={d.start} onChange={(v) => set({ start: v })} />
      <DateField field="end" label="Last day" optional value={d.end} min={d.start} onChange={(v) => set({ end: v })} />
      {error && (
        <p className="error wide" role="alert">
          {error}
        </p>
      )}
    </>
  )
}

/** The fields for each kind of letter. */
function Details({ kind, d, set, today, error }) {
  const text = (field, label, extra = {}) => (
    <TextField field={field} label={label} value={d[field]} onChange={(v) => set({ [field]: v })} wide {...extra} />
  )
  switch (kind) {
    case 'medical':
      return (
        <>
          <Dates d={d} set={set} error={error} />
          {text('illness', 'What illness?', { placeholder: 'viral fever', suggestions: SUGGEST.illness })}
          <Tick field="cert" checked={d.cert} onChange={(v) => set({ cert: v })}>
            I have a medical certificate
          </Tick>
        </>
      )
    case 'od': {
      const over = span(d.start, d.end, today)?.tense === 'past'
      return (
        <>
          {text('event', 'Event name', { placeholder: 'Smart India Hackathon' })}
          <Chips field="kind" label="What kind of event?" options={OD_KINDS} labels={KIND_LABELS} value={d.kind} onChange={(v) => set({ kind: v })} />
          {text('org', 'Organised by', { optional: true, placeholder: 'IEEE Student Branch' })}
          {text('venue', 'Where is it?', { optional: true, placeholder: 'Anna University, Chennai' })}
          <Dates d={d} set={set} error={error} />
          {over && (
            <Tick field="cert" checked={d.cert} onChange={(v) => set({ cert: v })}>
              I have my participation certificate
            </Tick>
          )}
        </>
      )
    }
    case 'idcard': {
      const what = d.what === 'damaged' ? 'damaged' : 'lost'
      return (
        <>
          <Chips field="what" label="What happened?" options={['lost', 'damaged']} labels={IDCARD_LABELS} value={what} onChange={(v) => set({ what: v })} />
          {what === 'lost' && (
            <>
              <DateField field="date" label="When?" optional value={d.date} max={today} onChange={(v) => set({ date: v })} />
              {text('place', 'Where?', { optional: true, placeholder: 'college bus', wide: false })}
              {error && (
                <p className="error wide" role="alert">
                  {error}
                </p>
              )}
            </>
          )}
        </>
      )
    }
    case 'complaint':
      return (
        <>
          {text('topic', 'What is the problem?', { placeholder: 'broken fans in our classroom', suggestions: SUGGEST.topic })}
          {text('details', 'Tell them more', { optional: true, multiline: true, placeholder: 'Three of the five fans have not worked since the rains.' })}
          {text('since', 'How long has it been going on?', { optional: true, placeholder: 'two weeks' })}
          {text('ask', 'What should they do?', { optional: true, placeholder: 'repair the fans' })}
        </>
      )
    case 'bonafide':
      return (
        <>
          <Chips
            field="purpose"
            label="What do you need it for?"
            options={PURPOSES.map((p) => p.id)}
            labels={PURPOSE_LABELS}
            value={d.purpose}
            onChange={(v) => set({ purpose: v })}
          />
          {d.purpose === 'other' && text('other', 'What is it for?', { placeholder: 'a hostel admission' })}
        </>
      )
    default:
      return (
        <>
          <Dates d={d} set={set} error={error} />
          {text('reason', 'Why do you need leave?', { placeholder: "my sister's wedding", suggestions: SUGGEST.reason })}
        </>
      )
  }
}

function AboutYou({ me, setMe, L, editing, setEditing }) {
  const complete = ME_REQUIRED.every((k) => filled(me[k]))
  const set = (patch) => setMe((m) => ({ ...m, ...patch }))
  const text = (field, label, extra = {}) => (
    <TextField field={field} label={label} value={me[field]} onChange={(v) => set({ [field]: v })} {...extra} />
  )

  if (complete && !editing) {
    return (
      <div className="me-card">
        <div>
          <p className="me-name">{me.name.trim()}</p>
          <p>Reg. No. {me.reg.trim()}</p>
          <p>
            {flat(L.from[2])}, {flat(L.from[3])}
          </p>
        </div>
        <button type="button" className="btn small" onClick={() => setEditing(true)}>
          Edit
        </button>
      </div>
    )
  }

  return (
    <div className="fields">
      {text('name', 'Your name', { placeholder: 'Priya Raman', autoComplete: 'name', wide: true })}
      {text('reg', 'Register number', { placeholder: '21CS045' })}
      {text('section', 'Section', { optional: true, placeholder: 'A' })}
      <Chips field="year" label="Year" options={YEARS} labels={YEAR_LABELS} value={me.year} onChange={(v) => set({ year: v })} />
      {text('course', 'Course', { optional: true, placeholder: 'B.Tech' })}
      {text('dept', 'Department', { placeholder: 'CSE' })}
      {text('college', 'College', { placeholder: 'ABC College of Engineering', autoComplete: 'organization', wide: true })}
      {text('city', 'City', { optional: true, placeholder: 'Chennai', autoComplete: 'address-level2' })}
      <button type="button" className="btn done" disabled={!complete} onClick={() => setEditing(false)}>
        Done
      </button>
    </div>
  )
}

/* ---------------- the letter ---------------- */

function Line({ parts, onBlank }) {
  return parts.map((p, i) =>
    typeof p === 'string' ? (
      <Fragment key={i}>{p}</Fragment>
    ) : (
      <button key={i} type="button" className="blank" onClick={() => onBlank(p.f)}>
        {p.m}
      </button>
    ),
  )
}

function Address({ title, lines, onBlank }) {
  return (
    <p className="addr">
      {title},
      {punctuate(lines).map((l, i) => (
        <Fragment key={i}>
          <br />
          <Line parts={l} onBlank={onBlank} />
        </Fragment>
      ))}
    </p>
  )
}

function Postmark({ date }) {
  const [d, m, y] = date.split(' ')
  return (
    <svg className="postmark" viewBox="0 0 132 64" aria-hidden="true">
      <circle cx="32" cy="32" r="26" />
      <circle className="thin" cx="32" cy="32" r="19" />
      <text x="32" y="30">
        {d} {m?.slice(0, 3)}
      </text>
      <text x="32" y="42">
        {y}
      </text>
      {[17, 27, 37, 47].map((y0) => (
        <path key={y0} d={`M62 ${y0} q7 -6 14 0 t14 0 t14 0 t14 0 t14 0`} />
      ))}
    </svg>
  )
}

function Paper({ L, ready, onBlank }) {
  return (
    <article className={ready ? 'paper ready' : 'paper'} aria-label="Letter preview">
      <div className="sheet">
        <div className="stamp" aria-hidden="true">
          <div className="stamp-shadow">
            <div className="stamp-cut">
              <PigeonMini />
            </div>
          </div>
          {ready && <Postmark date={L.date} />}
        </div>
        <Address title="From" lines={L.from} onBlank={onBlank} />
        <Address title="To" lines={L.to} onBlank={onBlank} />
        <p>Date: {L.date}</p>
        <p className="subject">
          Subject: <Line parts={L.subject} onBlank={onBlank} />
        </p>
        <p>{L.salutation}</p>
        {L.body.map((b, i) => (
          <p key={i}>
            <Line parts={b} onBlank={onBlank} />
          </p>
        ))}
        <p>{L.closing[0]}</p>
        <p className="sign">
          {L.closing[1]}
          <span className="sign-space" />
          <Line parts={L.sign[0]} onBlank={onBlank} />
        </p>
      </div>
    </article>
  )
}

/* ---------------- app ---------------- */

export default function App() {
  const today = useToday()
  const [type, setType] = useLocalStorage('letter.type', 'leave')
  const [me, setMe] = useLocalStorage('letter.me', {})
  const [all, setAll] = useLocalStorage('letter.details', {})
  const [addr, setAddr] = useLocalStorage('letter.addr', 'Sir')
  const [editing, setEditing] = useState(() => !ME_REQUIRED.every((k) => filled(me[k])))
  const [flash, setFlash] = useState(null)
  const [actionsInView, setActionsInView] = useState(true)
  const timer = useRef(0)
  const actionsRef = useRef(null)
  const outRef = useRef(null)

  const kind = TYPES.some((t) => t.id === type) ? type : 'leave'
  const d = all[kind] ?? {}
  const setD = (patch) => setAll((a) => ({ ...a, [kind]: { ...(a[kind] ?? {}), ...patch } }))
  const L = buildLetter({ type: kind, me, details: d, addr, today })
  const ready = L.missing.length === 0 && !L.error
  const mood = flash ? 'sent' : L.error ? 'oops' : ready ? 'ready' : !anyFilled(me) && !anyFilled(d) ? 'idle' : 'writing'
  const g = guide(mood, L, flash)
  const canShare = typeof navigator.share === 'function'

  useEffect(() => () => clearTimeout(timer.current), [])

  // the dock at the bottom shows up whenever the letter's buttons are scrolled away
  useEffect(() => {
    const el = actionsRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setActionsInView(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const say = (what) => {
    clearTimeout(timer.current)
    setFlash(what)
    timer.current = setTimeout(() => setFlash(null), 2600)
  }

  // click a yellow blank (or "Fill the next blank") to jump to its field
  const jump = (field) => {
    if (ME_KEYS.has(field)) setEditing(true)
    requestAnimationFrame(() => requestAnimationFrame(() => focusField(field)))
  }
  const nextBlank = () => {
    if (L.error) return focusField(kind === 'idcard' ? 'date' : 'end')
    if (L.missing[0]) jump(L.missing[0].field)
  }

  const copy = async () => {
    if (await copyText(toText(L))) say('copied')
  }
  const share = async () => {
    try {
      await navigator.share({ title: flat(L.subject), text: toText(L) })
      say('shared')
    } catch {
      // closed the share sheet; nothing to do
    }
  }
  const print = () => {
    window.print()
    say('printed')
  }

  const clearLetter = () => setAll((a) => ({ ...a, [kind]: {} }))
  const clearAll = () => {
    if (!confirm('Clear your details and every letter you started on this device?')) return
    setMe({})
    setAll({})
    setAddr('Sir')
    setEditing(true)
  }

  return (
    <div className="wrap">
      <header className="head">
        <h1 className="logo">
          <img src="/icon.svg" width="52" height="52" alt="" />
          Letter Buddy
        </h1>
        <p>Formal college letters, ready in a minute.</p>
      </header>

      <main className="desk">
        <div className="form">
          <section className="panel" aria-labelledby="step-1">
            <h2 className="step" id="step-1">
              <span className="num" aria-hidden="true">1</span>
              Pick your letter
            </h2>
            <div className="types">
              {TYPES.map((t) => (
                <button key={t.id} type="button" className="type" aria-pressed={kind === t.id} onClick={() => setType(t.id)}>
                  <strong>{t.label}</strong>
                  <span>{t.hint}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="panel" aria-labelledby="step-2">
            <h2 className="step" id="step-2">
              <span className="num" aria-hidden="true">2</span>
              About you
            </h2>
            <AboutYou me={me} setMe={setMe} L={L} editing={editing} setEditing={setEditing} />
          </section>

          <section className="panel" aria-labelledby="step-3">
            <h2 className="step" id="step-3">
              <span className="num" aria-hidden="true">3</span>
              Letter details
            </h2>
            <div className="fields">
              <Details kind={kind} d={d} set={setD} today={today} error={L.error} />
              <Chips
                field="recipient"
                label="Send it to"
                options={TYPE_RECIPIENTS[kind]}
                labels={RECIPIENTS}
                value={L.recipient}
                onChange={(v) => setD({ recipient: v })}
              />
              <Chips field="addr" label="Address them as" options={ADDRESS} labels={ADDRESS_LABELS} value={addr} onChange={setAddr} />
            </div>
            {anyFilled(d) && (
              <button type="button" className="link clear" onClick={clearLetter}>
                Clear these details
              </button>
            )}
          </section>
        </div>

        <section className="out" ref={outRef} aria-label="Your letter">
          <div className={`courier ${mood}`}>
            <Pigeon mood={mood} />
            <div className="bubble" role="status">
              <p className="lead">{g.title}</p>
              <p className="note">{g.note}</p>
            </div>
          </div>

          <div className="actions" ref={actionsRef}>
            {ready ? (
              <>
                <button type="button" className="btn go" onClick={copy}>
                  Copy letter
                </button>
                {canShare && (
                  <button type="button" className="btn" onClick={share}>
                    Share
                  </button>
                )}
                <button type="button" className={canShare ? 'btn' : 'btn solo'} onClick={print}>
                  Print or save PDF
                </button>
              </>
            ) : (
              <button type="button" className="btn next" onClick={nextBlank}>
                {L.error ? 'Fix the dates' : 'Fill the next blank'}
              </button>
            )}
          </div>

          <Paper L={L} ready={ready} onBlank={jump} />
        </section>
      </main>

      <footer className="foot">
        <span>Your details stay on this device.</span>
        <button type="button" className="link" onClick={clearAll}>
          Clear my details
        </button>
      </footer>

      <div className={actionsInView ? 'dock hide' : 'dock'} inert={actionsInView}>
        <Pigeon mood={mood} />
        <p>{g.title}</p>
        {ready ? (
          <button type="button" className="btn go" onClick={() => outRef.current?.scrollIntoView({ behavior: smooth(), block: 'start' })}>
            See letter
          </button>
        ) : (
          <button type="button" className="btn" onClick={nextBlank}>
            {L.error ? 'Fix dates' : 'Fill next'}
          </button>
        )}
      </div>
    </div>
  )
}

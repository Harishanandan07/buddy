import { useEffect, useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import { DAYS, dayName, toMin, fmtTime, fmtDuration, sortClasses, timeline, now as whatsNow, urgency } from './lib/schedule'
import Capy from './components/Capy'

const SAMPLE = {
  1: [c('Operating Systems', '09:00', '09:50', '101'), c('DBMS', '10:00', '10:50', '204'), c('Computer Networks', '13:30', '14:20', 'Lab 2')],
  2: [c('Discrete Maths', '09:00', '09:50', '105'), c('Java Lab', '11:00', '12:40', 'Lab 1')],
  3: [c('DBMS', '09:00', '09:50', '204'), c('Operating Systems', '10:00', '10:50', '101'), c('Discrete Maths', '14:30', '15:20', '105')],
  4: [c('Computer Networks', '10:00', '10:50', '203'), c('DBMS Lab', '13:30', '15:10', 'Lab 3')],
  5: [c('Operating Systems', '09:00', '09:50', '101'), c('Computer Networks', '11:00', '11:50', '203')],
}
function c(subject, start, end, room) {
  return { id: crypto.randomUUID(), subject, start, end, room }
}

const where = (room) => (!room ? '' : /^\d/.test(room) ? `Room ${room}` : room)

/** Current day + minutes, ticking every 30s. `?day=1&time=11:00` overrides it for demos. */
function useClock() {
  const read = () => {
    const q = new URLSearchParams(location.search)
    const d = new Date()
    const day = q.has('day') ? Number(q.get('day')) : d.getDay()
    const minutes = q.has('time') ? toMin(q.get('time')) : d.getHours() * 60 + d.getMinutes()
    return { day, minutes }
  }
  const [clock, setClock] = useState(read)
  useEffect(() => {
    const t = setInterval(() => setClock(read()), 30000)
    return () => clearInterval(t)
  }, [])
  return clock
}

function verdict(timetable, day, minutes) {
  const hasAny = Object.values(timetable).some((list) => list?.length)
  if (!hasAny) {
    return { mood: 'empty', badge: 'Set up', lead: 'Add your timetable', note: 'It takes two minutes. Or try the sample timetable below.' }
  }
  const today = timetable[day] ?? []
  const s = whatsNow(today, minutes)

  if (s.state === 'none') {
    return { mood: 'none', badge: 'No classes', lead: 'No classes today', note: `Enjoy your ${dayName(day)}.` }
  }
  if (s.state === 'done') {
    return { mood: 'done', badge: 'Done for today', lead: 'Classes are over', note: `Last one ended at ${fmtTime(s.last.end)}. Go relax.` }
  }
  if (s.state === 'class') {
    const then =
      s.next && s.freeAfter >= 15 ? `Then you're free for ${fmtDuration(s.freeAfter)}.`
      : s.next ? `${s.next.subject} is right after.`
      : 'Last class of the day.'
    return {
      mood: 'class',
      badge: 'In class',
      lead: 'In class now',
      big: s.current.subject,
      bigSmall: true,
      note: `Until ${fmtTime(s.current.end)}${s.current.room ? `, ${where(s.current.room)}` : ''}. ${then}`,
    }
  }
  // before the first class, or a free gap
  const u = urgency(s.minutes)
  const place = s.next.room ? ` in ${where(s.next.room)}` : ''
  if (u !== 'chill') {
    return {
      mood: u,
      badge: u === 'hurry' ? 'Hurry' : 'Starts soon',
      lead: `${s.next.subject} starts in`,
      big: fmtDuration(s.minutes),
      note: `At ${fmtTime(s.next.start)}${place}.`,
    }
  }
  return {
    mood: 'chill',
    badge: s.state === 'free' ? 'Free period' : 'Free',
    lead: "You're free until",
    big: fmtTime(s.next.start),
    note: `${fmtDuration(s.minutes)} to go. ${s.state === 'free' ? 'Next' : 'First'}: ${s.next.subject}${place}.`,
  }
}

function Today({ classes, minutes }) {
  const items = timeline(classes)
  return (
    <ol className="timeline">
      {items.map((it) => {
        const live = toMin(it.start) <= minutes && minutes < toMin(it.end)
        const past = minutes >= toMin(it.end)
        return (
          <li key={`${it.type}-${it.start}`} className={`slot ${it.type} ${live ? 'live' : ''} ${past ? 'past' : ''}`}>
            <span className="slot-time">{fmtTime(it.start)}</span>
            {it.type === 'free' ? (
              <span className="slot-body">Free period, {fmtDuration(it.minutes)}</span>
            ) : (
              <span className="slot-body">
                <b>{it.subject}</b>
                {it.room && <span className="slot-room">{where(it.room)}</span>}
              </span>
            )}
            {live && <span className="now-tag">Now</span>}
          </li>
        )
      })}
    </ol>
  )
}

function Editor({ timetable, setTimetable, initialDay }) {
  const [day, setDay] = useState(DAYS.some((d) => d.n === initialDay) ? initialDay : 1)
  const list = sortClasses(timetable[day] ?? [])
  const [form, setForm] = useState({ subject: '', start: '09:00', end: '09:50', room: '' })
  const [error, setError] = useState('')

  function suggestNext(fromEnd) {
    const startMin = toMin(fromEnd) + 10
    const hh = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
    return { start: hh(startMin), end: hh(startMin + 50) }
  }

  function pickDay(n) {
    setDay(n)
    const l = sortClasses(timetable[n] ?? [])
    setForm({ subject: '', room: '', ...(l.length ? suggestNext(l[l.length - 1].end) : { start: '09:00', end: '09:50' }) })
    setError('')
  }

  function add(e) {
    e.preventDefault()
    if (!form.subject.trim()) return setError('Type the subject name.')
    if (toMin(form.end) <= toMin(form.start)) return setError('End time has to be after the start time.')
    const clash = list.find((x) => toMin(form.start) < toMin(x.end) && toMin(x.start) < toMin(form.end))
    if (clash) return setError(`That overlaps with ${clash.subject} (${fmtTime(clash.start)}).`)
    const entry = { id: crypto.randomUUID(), subject: form.subject.trim(), start: form.start, end: form.end, room: form.room.trim() }
    setTimetable({ ...timetable, [day]: [...(timetable[day] ?? []), entry] })
    setForm({ subject: '', room: '', ...suggestNext(form.end) }) // next class usually starts ~10 min later
    setError('')
  }

  function remove(id) {
    setTimetable({ ...timetable, [day]: (timetable[day] ?? []).filter((x) => x.id !== id) })
  }

  return (
    <div className="editor">
      <div className="days" role="tablist" aria-label="Day">
        {DAYS.map((d) => (
          <button key={d.n} type="button" role="tab" aria-selected={day === d.n} className="chip" onClick={() => pickDay(d.n)}>
            {d.short}
            {(timetable[d.n]?.length ?? 0) > 0 && <span className="dot" aria-label="has classes" />}
          </button>
        ))}
      </div>

      {list.length > 0 ? (
        <ul className="class-list">
          {list.map((x) => (
            <li key={x.id}>
              <span className="cl-time">{fmtTime(x.start)} – {fmtTime(x.end)}</span>
              <span className="cl-name"><b>{x.subject}</b>{x.room && <span> {where(x.room)}</span>}</span>
              <button type="button" className="link" onClick={() => remove(x.id)} aria-label={`Remove ${x.subject}`}>Remove</button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No classes on {dayName(day)} yet.</p>
      )}

      <form className="add" onSubmit={add}>
        <label className="full">
          Subject
          <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. DBMS" />
        </label>
        <label>
          Starts
          <input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} required />
        </label>
        <label>
          Ends
          <input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} required />
        </label>
        <label className="full">
          Room <span className="hint">optional</span>
          <input value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="e.g. 204 or Lab 2" />
        </label>
        {error && <p className="error full" role="alert">{error}</p>}
        <button className="btn go full">Add to {dayName(day)}</button>
      </form>
    </div>
  )
}

export default function App() {
  const [timetable, setTimetable] = useLocalStorage('bell.timetable', {})
  const { day, minutes } = useClock()
  const v = verdict(timetable, day, minutes)
  const todayClasses = timetable[day] ?? []
  const isEmpty = !Object.values(timetable).some((l) => l?.length)

  return (
    <main className="wrap">
      <header className="head">
        <h1 className="logo">
          <img src="/icon.svg" alt="" width="52" height="52" />
          Bell Buddy
        </h1>
        <p>Know when your next class is, and when you're free.</p>
      </header>

      <section className="panel">
        <div className={`answer ${v.mood}`} aria-live="polite">
          <Capy mood={v.mood} />
          <div className="bubble">
            <span className="badge">{v.badge}</span>
            <p className="lead">{v.lead}</p>
            {v.big && <p className={`big ${v.bigSmall ? 'small' : ''}`}>{v.big}</p>}
            <p className="note">{v.note}</p>
          </div>
        </div>

        {todayClasses.length > 0 && (
          <div className="today">
            <h2>Today, {dayName(day)}</h2>
            <Today classes={todayClasses} minutes={minutes} />
          </div>
        )}

        {isEmpty && (
          <button type="button" className="btn sample" onClick={() => setTimetable(SAMPLE)}>
            Try a sample timetable
          </button>
        )}
      </section>

      <details className="panel edit" open={isEmpty}>
        <summary>{isEmpty ? 'Add your timetable' : 'Edit timetable'}</summary>
        <Editor timetable={timetable} setTimetable={setTimetable} initialDay={day} />
      </details>

      <footer className="foot">
        <span>Saved on this device only.</span>
        {!isEmpty && (
          <button type="button" className="link" onClick={() => confirm('Delete your whole timetable?') && setTimetable({})}>
            Clear timetable
          </button>
        )}
      </footer>
    </main>
  )
}

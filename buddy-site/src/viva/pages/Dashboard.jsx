import { Link } from '../../router'
import { KEYS, sessionScore, stats, useStored } from '../store'
import { AiPill, Perch, TopicLine, fmtDate, useVivaTitle } from '../ui'

const MODES = [
  { to: '/viva/professor', name: 'Professor Mode', text: 'Full mock viva with grades', ai: true, main: true },
  { to: '/viva/rapid', name: 'Rapid Fire', text: 'Quick questions, timer on' },
  { to: '/viva/last-minute', name: 'Last Minute', text: 'Formulas and definitions' },
  { to: '/viva/explain', name: 'Explain Simply', text: 'Any topic in plain words', ai: true },
  { to: '/viva/upload', name: 'Lab Manual', text: 'Questions from your PDF', ai: true },
]

export default function Dashboard() {
  useVivaTitle('Practice')
  const [topic] = useStored(KEYS.topic)
  const [sessions] = useStored(KEYS.sessions, [])
  const [live] = useStored(KEYS.live)
  const s = stats(sessions)

  return (
    <div className="vwrap page">
      <div className="dash-top">
        <Perch mood={s.avg != null && s.avg >= 70 ? 'happy' : 'idle'} size="sm">
          <p>{topic ? 'What shall we practise?' : 'Hi! Which experiment is your viva on?'}</p>
        </Perch>
        <AiPill />
      </div>

      {live && (
        <Link to="/viva/professor" className="resume">
          <strong>Finish your viva on {live.experiment}</strong>
          <span>
            {live.turns.filter((t) => t.answered).length} of {live.total} answered
          </span>
        </Link>
      )}

      {topic ? (
        <TopicLine topic={topic} />
      ) : (
        <Link to="/viva/subjects" className="pick-cta">
          <strong>Pick your experiment</strong>
          <span>Choose from 15 experiments in 5 subjects, or type your own.</span>
        </Link>
      )}

      <ul className="mode-grid">
        {MODES.map((m) => (
          <li key={m.to} className={m.main ? 'main' : ''}>
            <Link to={m.to} className="mode">
              <strong>{m.name}</strong>
              <span>{m.text}</span>
              {m.ai && <em>Uses AI</em>}
            </Link>
          </li>
        ))}
      </ul>

      <section className="prep" aria-labelledby="prep-h">
        <h2 id="prep-h">My preparation</h2>
        {s.count === 0 ? (
          <p className="muted">Nothing yet. Finish a Professor Mode or Rapid Fire round and your scores show up here.</p>
        ) : (
          <>
            <dl className="nums">
              <div>
                <dt>Practice rounds</dt>
                <dd>{s.count}</dd>
              </div>
              <div>
                <dt>Average, last 5</dt>
                <dd>{s.avg}%</dd>
              </div>
              <div>
                <dt>Days practised</dt>
                <dd>{s.days}</dd>
              </div>
            </dl>
            {s.weak.length > 0 && (
              <div className="weak">
                <h3>Needs another look</h3>
                <ul>
                  {s.weak.map((w) => (
                    <li key={w.experiment}>
                      <span>{w.experiment}</span>
                      <b>{w.avg}%</b>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <h3 className="recent-h">Recent</h3>
            <ul className="recent">
              {sessions.slice(0, 3).map((x) => (
                <li key={x.id}>
                  <Link to={`/viva/report/${x.id}`}>
                    <span>
                      <strong>{x.experiment}</strong>
                      <small>
                        {x.mode === 'rapid' ? 'Rapid Fire' : 'Professor Mode'}, {fmtDate(x.date)}
                      </small>
                    </span>
                    <b>{sessionScore(x)}%</b>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/viva/history" className="more">
              All history
            </Link>
          </>
        )}
      </section>
    </div>
  )
}

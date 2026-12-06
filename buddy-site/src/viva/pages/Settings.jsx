import { navigate } from '../../router'
import { useAiStatus } from '../ai'
import { DEFAULT_SETTINGS, KEYS, clearAll, useSettings, useStored } from '../store'
import { Choice, Head, useVivaTitle } from '../ui'

export default function Settings() {
  useVivaTitle('Settings')
  const [s, set] = useSettings()
  const [doc] = useStored(KEYS.doc)
  const [sessions] = useStored(KEYS.sessions, [])
  const ai = useAiStatus()

  return (
    <div className="vwrap page narrow">
      <Head title="Settings" />

      <section className="card setup">
        <h2>Practice</h2>
        <Choice
          name="slevel"
          label="Professor Mode strictness"
          value={s.level}
          options={[
            ['easy', 'Easy'],
            ['normal', 'Normal'],
            ['tough', 'Tough'],
          ]}
          onChange={(level) => set({ level })}
        />
        <Choice
          name="stotal"
          label="Questions per mock viva"
          value={s.total}
          options={[
            [3, '3'],
            [5, '5'],
            [10, '10'],
          ]}
          onChange={(total) => set({ total })}
        />
        <label className="check">
          <input type="checkbox" checked={s.timer} onChange={(e) => set({ timer: e.target.checked })} />
          <span>Timer in Rapid Fire</span>
        </label>
        <button type="button" className="linkish" onClick={() => set(DEFAULT_SETTINGS)}>
          Reset to defaults
        </button>
      </section>

      <section className="card">
        <h2>AI</h2>
        <p className={`ai-state ai-${ai.state}`}>
          <i aria-hidden="true" />
          {ai.state === 'ready' && 'The AI is set up and ready.'}
          {ai.state === 'checking' && 'Checking the AI…'}
          {ai.state === 'off' && "The AI isn't set up yet."}
          {ai.state === 'unreachable' && "The AI server isn't reachable."}
        </p>
        <p className="muted">
          Professor Mode, Explain Simply, lab manual questions and notes for your own experiments use Claude, an AI by Anthropic. What you type for
          those, and the related parts of your manual, are sent to it to get an answer. Rapid Fire and Last Minute for the built-in experiments
          work without AI.
        </p>
        {ai.state !== 'ready' && ai.state !== 'checking' && (
          <p className="ai-off-how">
            Site owner: set <code>ANTHROPIC_API_KEY</code> in the server environment (Vercel project settings, or <code>.env.local</code> when running
            locally), then restart.
          </p>
        )}
      </section>

      <section className="card">
        <h2>Your data</h2>
        <p className="muted">
          Saved in this browser only: {sessions.length} practice {sessions.length === 1 ? 'round' : 'rounds'}
          {doc ? `, and your lab manual (${doc.name})` : ''}.
        </p>
        <button
          type="button"
          className="vbtn danger"
          onClick={() => {
            if (confirm('Delete everything Viva Buddy saved in this browser: history, settings and your manual? This cannot be undone.')) {
              clearAll()
              navigate('/viva/app')
            }
          }}
        >
          Delete all my data
        </button>
      </section>
    </div>
  )
}

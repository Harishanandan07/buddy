import { useMemo, useState } from 'react'
import { Link } from '../../router'
import { SUBJECTS, shuffle } from '../bank'
import Parrot from '../Parrot'
import { Perch, useVivaTitle } from '../ui'

const MODES = [
  { name: 'Professor Mode', ai: true, text: 'A full mock viva. One question at a time, a grade for every answer, follow-ups on weak spots, and a report at the end.' },
  { name: 'Rapid Fire', ai: false, text: '5 to 20 quick questions against a timer. See the answer straight away and mark what you knew.' },
  { name: 'Your lab manual', ai: true, text: "Upload your college's manual. Polly asks questions from it only, and tells you when something isn't in it." },
  { name: 'Explain Simply', ai: true, text: 'Stuck on a topic? Get it in plain words, with an everyday example and the one line to say in the viva.' },
  { name: 'Last Minute', ai: false, text: 'Five minutes before you walk in: definitions, formulas and precautions on one screen.' },
  { name: 'My Preparation', ai: false, text: 'Your scores, the topics you keep missing, and every past viva with its answers.' },
]

const FAQ = [
  [
    'Will these exact questions come in my viva?',
    "Nobody can promise that. Polly asks the kind of questions examiners commonly ask for each experiment, so you'll be ready for most of what comes.",
  ],
  [
    'Is my lab manual uploaded anywhere?',
    'The PDF is read inside your browser. When you ask for questions or notes, only the related text is sent to the AI to write them. Nothing is saved on a server.',
  ],
  ['Do I need an account?', 'No. Your history is saved in this browser only. Clearing your browser data deletes it.'],
  [
    'Which subjects are covered?',
    `Hand-written questions for ${SUBJECTS.map((s) => s.name).join(', ')}. For any other experiment, type its name and the AI takes it from there.`,
  ],
  [
    'Is it free?',
    'Yes. The AI runs on the site owner’s key, so there is a limit on how many questions one person can ask in a few minutes.',
  ],
]

// A real question from the hand-written bank, so the sample is honest
function useSample() {
  return useMemo(() => {
    const all = SUBJECTS.flatMap((s) => s.experiments.flatMap((e) => e.cards.map((c) => ({ ...c, subject: s.name, exp: e.name }))))
    return shuffle(all)
  }, [])
}

function Demo() {
  const cards = useSample()
  const [i, setI] = useState(0)
  const [answer, setAnswer] = useState('')
  const [shown, setShown] = useState(false)
  const card = cards[i % cards.length]
  const next = () => {
    setI(i + 1)
    setAnswer('')
    setShown(false)
  }
  return (
    <div className="demo">
      <Perch mood={shown ? 'happy' : 'asking'} talkKey={i} size="lg">
        <span className="bubble-meta">
          {card.subject}, {card.exp}
        </span>
        <p className="bubble-q">{card.q}</p>
      </Perch>
      <div className="demo-side">
        <label className="field">
          <span>Your answer (just for you)</span>
          <textarea rows={3} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Say it out loud, or type it here" />
        </label>
        {shown ? (
          <div className="ideal">
            <strong>A good answer</strong>
            <p>{card.a}</p>
          </div>
        ) : null}
        <div className="row">
          {shown ? (
            <button type="button" className="vbtn accent" onClick={next}>
              Next question
            </button>
          ) : (
            <button type="button" className="vbtn accent" onClick={() => setShown(true)}>
              Show the answer
            </button>
          )}
          <Link to="/viva/subjects" className="vbtn ghost">
            Do the real thing
          </Link>
        </div>
        <p className="fine">
          This sample uses a hand-written question. In Professor Mode, the AI reads what you typed, grades it, and asks a follow-up.
        </p>
      </div>
    </div>
  )
}

export default function Landing() {
  useVivaTitle()
  return (
    <div className="landing">
      <section className="l-hero">
        <div className="vwrap l-hero-in">
          <div className="l-copy">
            <h1>Practise your lab viva with a parrot that asks back.</h1>
            <p>
              Polly asks the questions your examiner is likely to ask, one at a time. It grades every answer, tells you what was missing, and
              keeps track of the topics you need to fix.
            </p>
            <div className="row">
              <Link to="/viva/app" className="vbtn accent big">
                Start practising
              </Link>
              <Link to="/viva/last-minute" className="vbtn big">
                Viva in 5 minutes?
              </Link>
            </div>
          </div>
          <div className="l-art">
            <Parrot mood="idle" className="l-bird" title="Polly, a grey cockatiel with a yellow crest and orange cheeks" />
            <div className="l-perch" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="l-sec">
        <div className="vwrap">
          <h2>How it works</h2>
          <ol className="l-steps">
            <li>
              <strong>Pick your experiment</strong>
              <span>Choose from the list, type any experiment, or upload your lab manual.</span>
            </li>
            <li>
              <strong>Answer Polly</strong>
              <span>Type or say your answer. Polly grades it and asks a follow-up if it was shaky.</span>
            </li>
            <li>
              <strong>Fix what you missed</strong>
              <span>Your report shows the answers you should have given and what to revise.</span>
            </li>
          </ol>
        </div>
      </section>

      <section className="l-sec l-try">
        <div className="vwrap">
          <h2>Try a question</h2>
          <Demo />
        </div>
      </section>

      <section className="l-sec">
        <div className="vwrap">
          <h2>Six ways to get ready</h2>
          <ul className="l-modes">
            {MODES.map((m) => (
              <li key={m.name}>
                <div className="l-mode-top">
                  <h3>{m.name}</h3>
                  <span className={m.ai ? 'tagline ai' : 'tagline'}>{m.ai ? 'Uses AI' : 'Works offline'}</span>
                </div>
                <p>{m.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="l-sec l-manual">
        <div className="vwrap l-manual-in">
          <div className="pdf-sheet" aria-hidden="true">
            <span className="pdf-line w80" />
            <span className="pdf-line w60" />
            <span className="pdf-line hl w90" />
            <span className="pdf-line w70" />
            <span className="pdf-line hl w50" />
            <span className="pdf-line w80" />
          </div>
          <div>
            <h2>Bring your own lab manual</h2>
            <p>
              Every college words its experiments a little differently. Upload your manual as a PDF and Polly asks questions from it only. If
              your manual doesn't cover something, Polly says so instead of making it up.
            </p>
            <Link to="/viva/upload" className="vbtn accent">
              Upload a manual
            </Link>
          </div>
        </div>
      </section>

      <section className="l-sec">
        <div className="vwrap l-why">
          <h2>Why it helps</h2>
          <ul>
            <li>
              <strong>Saying it beats rereading it.</strong> A viva is spoken. Answering questions shows you the gaps that reading the record hides.
            </li>
            <li>
              <strong>Know your weak topics first.</strong> Your scores show which experiments need another look before the examiner finds them.
            </li>
            <li>
              <strong>Short sessions work.</strong> Five questions take five minutes. Do one between classes.
            </li>
          </ul>
        </div>
      </section>

      <section className="l-sec">
        <div className="vwrap l-faq">
          <h2>Questions</h2>
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="l-final">
        <div className="vwrap l-final-in">
          <Parrot mood="happy" className="l-final-bird" />
          <div>
            <h2>Your viva is coming. Polly is ready when you are.</h2>
            <Link to="/viva/app" className="vbtn accent big">
              Start practising
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

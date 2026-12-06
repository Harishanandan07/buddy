// Lab Manual Intelligence: read a PDF in the browser, then ask the AI for
// questions grounded only in it.
import { useRef, useState } from 'react'
import { Link, navigate } from '../../router'
import { askAi } from '../ai'
import { MAX_FILE_MB, MAX_PAGES, checkFile, looksScanned, readPdf, selectContext } from '../pdf'
import { KEYS, MAX_DOC_CHARS, useStored } from '../store'
import { AiGate, Choice, ErrorBox, Head, Thinking, useVivaTitle } from '../ui'

const COUNTS = [5, 10, 15, 20].map((n) => [n, String(n)])

function Drop({ onDoc }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')

  const take = async (file) => {
    setError('')
    const problem = checkFile(file)
    if (problem) return setError(problem)
    setProgress({ done: 0, total: 0 })
    try {
      const { pages, text } = await readPdf(file, (done, total) => setProgress({ done, total }))
      if (looksScanned(text)) throw new Error('This PDF looks like scanned images, so there is no text to read. Use a PDF where you can select the text.')
      const cut = text.length > MAX_DOC_CHARS
      onDoc({ name: file.name, pages, chars: Math.min(text.length, MAX_DOC_CHARS), cut, text: text.slice(0, MAX_DOC_CHARS), added: new Date().toISOString() })
    } catch (err) {
      setError(err.message || 'This PDF could not be read.')
    } finally {
      setProgress(null)
    }
  }

  if (progress)
    return (
      <div className="drop busy" role="status">
        <Thinking text={progress.total ? `Reading page ${progress.done} of ${progress.total}` : 'Opening your PDF'} />
      </div>
    )

  return (
    <>
      <div
        className={`drop ${over ? 'over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          take(e.dataTransfer.files[0])
        }}
      >
        <div className="pdf-sheet small" aria-hidden="true">
          <span className="pdf-line w80" />
          <span className="pdf-line hl w60" />
          <span className="pdf-line w70" />
        </div>
        <p>
          <strong>Drop your lab manual here</strong>
          <span>
            PDF with selectable text, up to {MAX_FILE_MB} MB and {MAX_PAGES} pages.
          </span>
        </p>
        <button type="button" className="vbtn accent" onClick={() => input.current.click()}>
          Choose a PDF
        </button>
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          hidden
          onChange={(e) => {
            take(e.target.files[0])
            e.target.value = ''
          }}
        />
      </div>
      {error && (
        <p className="v-error" role="alert">
          {error}
        </p>
      )}
      <p className="fine">The PDF is read on your device. Only the parts needed for your questions are sent to the AI.</p>
    </>
  )
}

function Generate({ doc }) {
  const [count, setCount] = useState(10)
  const [focus, setFocus] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [open, setOpen] = useState({})

  const go = async (e) => {
    e?.preventDefault()
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const context = selectContext(doc.text, focus, 50000)
      setResult(await askAi('questions', { count, focus: focus.trim(), context, experiment: focus.trim() }))
      setOpen({})
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h2>Questions from your manual</h2>
      <form onSubmit={go} className="gen-form" noValidate>
        <label className="field">
          <span>Which experiment or topic? (optional)</span>
          <input value={focus} maxLength={200} onChange={(e) => setFocus(e.target.value)} placeholder="Leave empty for the whole manual" />
        </label>
        <Choice name="gcount" label="How many?" value={count} options={COUNTS} onChange={setCount} />
        {!busy && <button className="vbtn accent">Write questions</button>}
      </form>
      {busy && <Thinking text="Polly is reading your manual" />}
      <ErrorBox error={error} onRetry={go} />
      {result && (
        <div className="gen-out">
          {result.missing && (
            <p className="missing">
              <strong>Not in your manual:</strong> {result.missing}
            </p>
          )}
          {result.questions.length === 0 ? (
            <p className="muted">Polly couldn&apos;t find enough in the manual to ask about that. Try a different topic.</p>
          ) : (
            <ol className="qa-list numbered">
              {result.questions.map((q, i) => (
                <li key={i}>
                  <button type="button" className="qa-q" aria-expanded={!!open[i]} onClick={() => setOpen({ ...open, [i]: !open[i] })}>
                    {q.q}
                  </button>
                  {open[i] && (
                    <div className="qa-a">
                      <p>{q.a}</p>
                      {q.source && <cite>From the manual: “{q.source}”</cite>}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
          <p className="fine">Tap a question to see its answer. Written by AI from your manual, so check anything that looks off.</p>
        </div>
      )}
    </div>
  )
}

export default function Upload() {
  useVivaTitle('Lab manual')
  const [doc, setDoc] = useStored(KEYS.doc)
  const [, setTopic] = useStored(KEYS.topic)
  const [saveErr, setSaveErr] = useState('')

  const keep = (d) => {
    setSaveErr('')
    if (setDoc(d) === false) setSaveErr('Your browser is out of storage space for this manual. Try a smaller PDF, or just the chapter you need.')
  }

  const practise = (to) => {
    setTopic({ subject: 'Lab manual', experiment: doc.name.replace(/\.pdf$/i, ''), manual: true, custom: true })
    navigate(to)
  }

  return (
    <div className="vwrap page narrow">
      <Head title="Your lab manual" sub="Upload your college's manual and Polly asks questions from it, and only from it." />
      <AiGate what="Lab manual questions">
        {!doc ? (
          <>
            <Drop onDoc={keep} />
            {saveErr && <p className="v-error">{saveErr}</p>}
          </>
        ) : (
          <>
            <div className="doc-card">
              <div className="pdf-sheet small" aria-hidden="true">
                <span className="pdf-line w80" />
                <span className="pdf-line hl w60" />
                <span className="pdf-line w70" />
              </div>
              <div>
                <strong>{doc.name}</strong>
                <span>
                  {doc.pages} {doc.pages === 1 ? 'page' : 'pages'}, about {Math.round(doc.chars / 6).toLocaleString('en-IN')} words
                  {doc.cut ? '. Only the first part was kept because the manual is very long.' : ''}
                </span>
              </div>
              <button type="button" className="linkish" onClick={() => confirm('Remove this manual from Viva Buddy?') && setDoc(null)}>
                Remove
              </button>
            </div>
            <div className="row">
              <button type="button" className="vbtn" onClick={() => practise('/viva/professor')}>
                Mock viva from this manual
              </button>
              <button type="button" className="vbtn" onClick={() => practise('/viva/last-minute')}>
                Last-minute notes
              </button>
            </div>
            <Generate doc={doc} />
          </>
        )}
      </AiGate>
      <p className="fine">
        Prefer the built-in experiments? <Link to="/viva/subjects">Pick one here</Link>.
      </p>
    </div>
  )
}

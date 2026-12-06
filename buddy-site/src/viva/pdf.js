// Reading a lab manual PDF in the browser, and picking the parts of it that
// matter for a question. The PDF itself never leaves the device; only the
// selected text is sent to the AI when you ask for questions or notes.

export const MAX_FILE_MB = 15
export const MAX_PAGES = 120

/** Why a file can't be used, or null if it is fine. */
export function checkFile(file) {
  if (!file) return 'Choose a PDF file first.'
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
  if (!isPdf) return 'That is not a PDF. Upload your lab manual as a .pdf file.'
  if (file.size === 0) return 'That file is empty.'
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `That PDF is over ${MAX_FILE_MB} MB. Upload just the chapter you need.`
  return null
}

/** Extract the text of every page. onPage(done, total) reports progress. */
export async function readPdf(file, onPage = () => {}) {
  const pdfjs = await import('pdfjs-dist')
  const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

  const data = new Uint8Array(await file.arrayBuffer())
  const task = pdfjs.getDocument({ data, isEvalSupported: false })
  let doc
  try {
    doc = await task.promise
  } catch (err) {
    if (err?.name === 'PasswordException') throw new Error('This PDF is password protected. Remove the password and try again.')
    throw new Error('This PDF could not be opened. It may be damaged.')
  }
  if (doc.numPages > MAX_PAGES) {
    await task.destroy()
    throw new Error(`This PDF has ${doc.numPages} pages. Upload ${MAX_PAGES} pages or fewer, just the part you need.`)
  }

  const pages = []
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i)
    const content = await page.getTextContent()
    let line = ''
    for (const item of content.items) {
      line += item.str
      line += item.hasEOL ? '\n' : ' '
    }
    pages.push(tidy(line))
    onPage(i, doc.numPages)
  }
  await task.destroy()
  return { pages: pages.length, text: pages.map((p, i) => `[Page ${i + 1}]\n${p}`).join('\n\n') }
}

export const tidy = (s) =>
  s
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

/** Text with fewer than this many letters is probably a scanned (image) PDF. */
export const looksScanned = (text) => (text.match(/[a-z]/gi) ?? []).length < 300

// ---------- choosing the relevant parts ----------

/** Split into ~size-character chunks along paragraph lines. */
export function chunk(text, size = 1500) {
  const out = []
  let cur = ''
  for (const para of text.split(/\n(?=\S)/)) {
    if (cur && cur.length + para.length > size) {
      out.push(cur)
      cur = ''
    }
    if (para.length > size) {
      for (let i = 0; i < para.length; i += size) out.push(para.slice(i, i + size))
    } else cur += (cur ? '\n' : '') + para
  }
  if (cur) out.push(cur)
  return out
}

const STOP = new Set('the a an of and or to in on for is are be by with what how why which this that from as at it its into using use'.split(' '))
const words = (s) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 2 && !STOP.has(w))

/**
 * The parts of the manual most related to `query`, kept in their original
 * order and within `budget` characters. With no query (or a short manual) it
 * returns the start of the manual.
 */
export function selectContext(text, query, budget = 40000) {
  if (!text) return ''
  if (text.length <= budget) return text
  const chunks = chunk(text)
  const q = new Set(words(query ?? ''))
  if (!q.size) return chunks.reduce((acc, c) => (acc.length + c.length + 2 <= budget ? acc + (acc ? '\n\n' : '') + c : acc), '')
  const scored = chunks.map((c, i) => {
    const w = words(c)
    const hits = w.filter((x) => q.has(x)).length
    return { i, c, score: hits / Math.sqrt(w.length + 1) }
  })
  const picked = []
  let used = 0
  for (const s of [...scored].sort((a, b) => b.score - a.score || a.i - b.i)) {
    if (used + s.c.length + 2 > budget) continue
    picked.push(s)
    used += s.c.length + 2
  }
  return picked
    .sort((a, b) => a.i - b.i)
    .map((s) => s.c)
    .join('\n\n')
}

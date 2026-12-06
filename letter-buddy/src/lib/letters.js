// Letter Buddy's letter engine. No AI: fixed templates plus a few grammar
// rules, so whatever a student types slots into a proper formal letter.

/* ---------------- choices shown in the form ---------------- */

export const TYPES = [
  { id: 'leave', label: 'Leave letter', hint: 'Taking a day or more off' },
  { id: 'medical', label: 'Medical leave', hint: 'When you are sick' },
  { id: 'od', label: 'On Duty (OD)', hint: 'Hackathons and events' },
  { id: 'idcard', label: 'ID card', hint: 'Lost or damaged card' },
  { id: 'complaint', label: 'Complaint', hint: 'Report a problem' },
  { id: 'bonafide', label: 'Bonafide', hint: 'Certificate request' },
]

export const RECIPIENTS = {
  advisor: 'Class Advisor',
  hod: 'HOD',
  principal: 'Principal',
  warden: 'Warden',
  librarian: 'Librarian',
}

// who each letter can go to; the first one is the usual choice
export const TYPE_RECIPIENTS = {
  leave: ['advisor', 'hod', 'principal'],
  medical: ['advisor', 'hod', 'principal'],
  od: ['hod', 'advisor', 'principal'],
  idcard: ['principal', 'hod'],
  complaint: ['principal', 'hod', 'warden', 'librarian'],
  bonafide: ['principal', 'hod'],
}

export const ADDRESS = ['Sir', 'Madam', 'Sir/Madam']
export const YEARS = ['I', 'II', 'III', 'IV']
export const OD_KINDS = ['hackathon', 'symposium', 'workshop', 'conference', 'sports meet', 'cultural fest', 'other']

export const PURPOSES = [
  { id: 'scholarship', label: 'Scholarship', phrase: 'for a scholarship application' },
  { id: 'loan', label: 'Education loan', phrase: 'for an education loan' },
  { id: 'bank', label: 'Bank account', phrase: 'to open a bank account' },
  { id: 'passport', label: 'Passport', phrase: 'for my passport application' },
  { id: 'buspass', label: 'Bus pass', phrase: 'for a bus pass' },
  { id: 'internship', label: 'Internship', phrase: 'for my internship application' },
  { id: 'other', label: 'Something else' },
]

// one-tap answers shown under some fields
export const SUGGEST = {
  reason: ['a family function', "my sister's wedding", 'going to my native place', 'a religious ceremony at home'],
  illness: ['fever', 'viral fever', 'cold and cough', 'a stomach infection'],
  topic: ['poor Wi-Fi in the hostel', 'broken fans in our classroom', 'irregular water supply', 'unhygienic food in the mess'],
}

/* ---------------- grammar helpers ---------------- */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

// words that stay capitalised at the start of a phrase
const PROPER = new Set([
  ...MONTHS.map((m) => m.toLowerCase()),
  ...WEEKDAYS,
  'diwali', 'deepavali', 'pongal', 'onam', 'eid', 'christmas', 'holi', 'navratri', 'dussehra', 'ramzan', 'ramadan',
  'bakrid', 'ugadi', 'vishu', 'sankranti', 'janmashtami', 'karthigai', 'thaipusam', 'easter', 'muharram', 'covid',
])

/** Trim, and drop punctuation at the end. */
export const trimEnd = (s) => (s ?? '').trim().replace(/[\s.,;:!?]+$/, '')

/** Capitalise a lone "i" the way people type it on phones. */
const fixI = (s) => s.replace(/(^|[\s(])i(?=$|[\s',.!?;:’)])/g, '$1I')

const clean = (s) => fixI(trimEnd(s))

/** For names and other identity fields: keep dots ("B.Tech", "A."), drop stray commas. */
const tidy = (s) => (s ?? '').trim().replace(/[\s,]+$/, '')

/**
 * Lower-case the first word when it is just capitalised ("Fever" -> "fever"),
 * so a phrase reads well mid-sentence. Keeps "I", acronyms, festivals, names
 * of months and anything with odd capitals ("Wi-Fi", "NCC").
 */
export function lowerFirst(s) {
  const word = s.split(/\s/, 1)[0].replace(/[.,;:!?]+$/, '')
  if (/^I(['’]\w+)?$/.test(word)) return s
  if (!/^[A-Z][a-z'’]*$/.test(word)) return s
  if (PROPER.has(word.toLowerCase().replace(/['’]s$/, ''))) return s
  return s[0].toLowerCase() + s.slice(1)
}

/** A full sentence: capital first letter, full stop at the end. */
export function sentence(s) {
  const t = clean(s)
  return t ? t[0].toUpperCase() + t.slice(1) + '.' : ''
}

export const aOrAn = (w) => (/^(uni|use|usu|eu|one|once)/i.test(w) ? 'a' : /^([aeiou]|hour|honest|honou?r)/i.test(w) ? 'an' : 'a')

const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

/* ---------------- reasons, places, asks ---------------- */

const LEADING_BECAUSE = /^(because\s+of|because|due\s+to|owing\s+to|on\s+account\s+of|as|since|for)\s+/i
const VERB_START = /^(have|has|had|need|needed|want|wanted|am|was|got|will|must|should|could|can['’]t|cannot|couldn['’]t|met|fell)\b/i
const STATE_START = /^(sick|unwell|ill|not\s+well|not\s+feeling\s+well|down\s+with|bedridden|hospitali[sz]ed|admitted|out\s+of\s+(station|town)|busy|injured)\b/i
const ING_START = /^(going|attending|travelling|traveling|visiting|leaving|shifting|moving|participating|taking|writing|appearing|suffering|feeling|having|recovering|undergoing|accompanying|celebrating|relocating)\b/i
const CLAUSE = /^(i|i['’](m|ve|d|ll)|we|we['’](re|ve)|there|it|he|she|they|(my|our)\s+\S+(\s+\S+)?\s+(is|are|was|were|has|have|had|will|got|passed|met|fell|died|expired|needs|needed))\b/i

/**
 * Turns whatever the student typed as a reason into something that follows
 * "as ..." (a clause) or "due to ..." (a noun phrase).
 *   "Fever"                     -> noun   "fever"
 *   "to attend a wedding"       -> clause "I have to attend a wedding"
 *   "my grandmother passed away"-> clause as typed
 */
export function reasonPhrase(raw, tense = 'future') {
  let s = clean(raw).replace(LEADING_BECAUSE, '')
  if (!s) return null
  s = lowerFirst(s)
  const past = tense === 'past'
  if (/^to\s/i.test(s)) return { kind: 'clause', text: `I ${past ? 'had' : 'have'} ${s}` }
  if (VERB_START.test(s)) return { kind: 'clause', text: `I ${s}` }
  if (STATE_START.test(s)) return { kind: 'clause', text: `I ${past ? 'was' : 'am'} ${s}` }
  if (ING_START.test(s)) {
    if (past && /^going\b/i.test(s)) return { kind: 'clause', text: `I had ${s.replace(/^going/i, 'gone')}` }
    return { kind: 'clause', text: `I ${past ? 'was' : 'am'} ${s}` }
  }
  if (CLAUSE.test(s)) return { kind: 'clause', text: s }
  return { kind: 'noun', text: s }
}

/** "Viral fever" / "suffering from viral fever" -> "viral fever" */
export function illnessPhrase(raw) {
  const s = clean(raw).replace(/^(suffering\s+from|suffered\s+from|having|had|down\s+with|sick\s+with|affected\s+(by|with)|due\s+to|because\s+of)\s+/i, '')
  return s ? lowerFirst(s) : ''
}

const PREP = /^(in|at|near|on|inside|outside|around|between|behind|beside|next\s+to|opposite|from|while|during|somewhere|into|under|within|along|across|by)\b/i
const DET = /^(my|the|our|a|an|this|that|his|her|their)\b/i
const COMMON_PLACES = new Set([
  'library', 'canteen', 'cafeteria', 'mess', 'hostel', 'bus', 'college', 'campus', 'class', 'classroom', 'lab', 'laboratory',
  'auditorium', 'seminar', 'hall', 'block', 'office', 'corridor', 'washroom', 'restroom', 'ground', 'playground', 'parking',
  'gym', 'stadium', 'garden', 'gate', 'entrance', 'station', 'train', 'metro', 'auto', 'van', 'shuttle', 'stairs', 'staircase',
  'lift', 'main', 'central', 'old', 'new', 'admin', 'department', 'computer', 'reading', 'sports', 'lecture', 'exam',
  'examination', 'food', 'girls', 'boys', 'ladies', 'first', 'second', 'third', 'top', 'back', 'front',
])
const AT_PLACES = new Set(['stop', 'stand', 'gate', 'entrance', 'station', 'counter', 'ground', 'junction', 'signal', 'desk', 'reception'])

/** Where something was lost: "College bus" -> "in the college bus", "Koyambedu bus stand" -> "at Koyambedu bus stand" */
export function placePhrase(raw) {
  const s = clean(raw)
  if (!s) return ''
  if (PREP.test(s)) return lowerFirst(s)
  const words = s.split(/\s+/)
  const prep = AT_PLACES.has(words[words.length - 1].toLowerCase()) ? 'at' : 'in'
  if (DET.test(s)) return `${prep} ${lowerFirst(s)}`
  if (/^[A-Z]/.test(words[0]) && !COMMON_PLACES.has(words[0].toLowerCase())) return `at ${s}`
  return `${prep} the ${lowerFirst(s)}`
}

/** Where an event happens: names stay as typed. */
function venuePhrase(raw) {
  const s = tidy(raw).replace(/\.$/, '')
  if (!s) return ''
  return PREP.test(s) ? lowerFirst(s) : `at ${s}`
}

/** What the student wants done, ready for "I kindly request you to ...". */
export function askPhrase(raw) {
  let s = clean(raw).replace(/^((please|kindly|pls|plz|i\s+request\s+you\s+to|request\s+you\s+to|you\s+to|to)\s+)+/i, '')
  if (!s) return 'look into this matter and take the necessary action at the earliest'
  s = lowerFirst(s).replace(/\basap$/i, 'as soon as possible')
  if (!/(at the earliest|as soon as possible|immediately|soon|quickly|urgently)$/i.test(s)) s += ' at the earliest'
  return s
}

/** "two weeks" -> "...for two weeks.", "last Monday" -> "...since last Monday." */
export function sincePhrase(raw) {
  let s = lowerFirst(clean(raw))
  if (!s) return ''
  const amount = '(a|an|one|two|three|four|five|six|seven|eight|nine|ten|few|a\\s+few|several|many|\\d+)'
  if (/^(since|from|for)\b/i.test(s)) {
    // already reads well
  } else if (new RegExp(`^${amount}\\s+(\\w+\\s+)?(day|week|month|year|semester|hour)s?\\b`, 'i').test(s)) {
    s = `for ${s}`
  } else if (/^(the\s+)?past\b/i.test(s) || new RegExp(`^(the\\s+)?last\\s+${amount}\\b`, 'i').test(s)) {
    s = `for ${s.replace(/^(the\s+)?/i, 'the ')}`
  } else {
    s = `since ${s}`
  }
  return `This has been going on ${s}.`
}

/** "Problem of broken fans" -> "broken fans" */
function topicPhrase(raw) {
  const s = clean(raw).replace(/^((the\s+)?(problem|issue)\s+(of|with)|about|regarding)\s+/i, '')
  return s ? lowerFirst(s) : ''
}

function otherPurpose(raw) {
  const s = lowerFirst(clean(raw))
  if (!s) return ''
  return /^(to|for)\s/i.test(s) ? s : `for ${s}`
}

/* ---------------- dates ---------------- */

const DAY = 86400000

/** "2026-12-08" -> { y, m, d, t } (t = UTC ms), or null */
export function parseISO(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '')
  if (!m) return null
  const y = +m[1]
  const mo = +m[2] - 1
  const d = +m[3]
  const t = Date.UTC(y, mo, d)
  const back = new Date(t)
  if (back.getUTCMonth() !== mo || back.getUTCDate() !== d) return null
  return { y, m: mo, d, t }
}

export const fmtDate = (p) => `${p.d} ${MONTHS[p.m]} ${p.y}`
export const fmtISO = (s) => {
  const p = parseISO(s)
  return p ? fmtDate(p) : ''
}

function range(a, b) {
  if (a.y !== b.y) return `${fmtDate(a)} to ${fmtDate(b)}`
  if (a.m !== b.m) return `${a.d} ${MONTHS[a.m]} to ${fmtDate(b)}`
  return `${a.d} to ${fmtDate(b)}`
}

/**
 * The days a letter is about.
 *   dates: "on 8 December 2026" | "from 8 to 10 December 2026"
 *   when:  "on 8 December 2026" | "for three days, from 8 to 10 December 2026"
 *   tense: future | present | past, compared with today
 */
export function span(start, end, today) {
  const a = parseISO(start)
  if (!a) return null
  const b = parseISO(end) ?? a
  if (b.t < a.t) return { error: 'The last day is before the first day.' }
  const days = Math.round((b.t - a.t) / DAY) + 1
  const now = parseISO(today)
  const tense = !now || a.t > now.t ? 'future' : b.t < now.t ? 'past' : 'present'
  const dates = days === 1 ? `on ${fmtDate(a)}` : `from ${range(a, b)}`
  const when = days === 1 ? dates : `for ${NUM[days] ?? days} days, ${dates}`
  return { days, tense, dates, when }
}

/** Academic year for a date: June onwards counts as the new year. "2026–27" */
export function academicYear(today) {
  const p = parseISO(today)
  if (!p) return ''
  const y = p.m >= 5 ? p.y : p.y - 1
  return `${y}–${String((y + 1) % 100).padStart(2, '0')}`
}

/* ---------------- letter parts ---------------- */

// A line is an array of parts: plain strings, or { m: label, f: field } for
// something the student still has to fill in.
const miss = (label, field) => ({ m: label, f: field })
const need = (value, label, field) => tidy(value) || miss(label, field)

function parts(...xs) {
  const out = []
  const add = (x) => {
    if (x == null || x === false || x === '') return
    if (Array.isArray(x)) return x.forEach(add)
    if (typeof x === 'string' && typeof out[out.length - 1] === 'string') out[out.length - 1] += x
    else out.push(x)
  }
  xs.forEach(add)
  return out
}

const section = (me) => tidy(me.section).replace(/^sec(tion)?\.?\s*/i, '').toUpperCase()
const yearPart = (me) => (YEARS.includes(me.year) ? `${me.year} Year` : miss('year', 'year'))
const course = (me) => (tidy(me.course) ? `${tidy(me.course)} ` : '')

/** "II Year B.Tech CSE - A" */
function classLine(me) {
  return parts(yearPart(me), ' ', course(me), need(me.dept, 'department', 'dept'), section(me) && ` - ${section(me)}`)
}

/** "II Year B.Tech CSE (Section A)", for use inside a sentence */
function classPhrase(me) {
  return parts(yearPart(me), ' ', course(me), need(me.dept, 'department', 'dept'), section(me) && ` (Section ${section(me)})`)
}

function fromLines(me) {
  return [
    parts(need(me.name, 'your name', 'name')),
    parts('Reg. No. ', need(me.reg, 'register number', 'reg')),
    classLine(me),
    parts(need(me.college, 'college', 'college')),
    tidy(me.city) && parts(tidy(me.city)),
  ].filter(Boolean)
}

function toLines(who, me) {
  const college = parts(need(me.college, 'college', 'college'))
  const city = tidy(me.city) && parts(tidy(me.city))
  const lines = {
    hod: [['The Head of the Department'], parts('Department of ', need(me.dept, 'department', 'dept')), college, city],
    advisor: [['The Class Advisor'], classLine(me), college, city],
    principal: [['The Principal'], college, city],
    warden: [['The Warden'], college, city],
    librarian: [['The Librarian'], college, city],
  }
  return lines[who].filter(Boolean)
}

/* ---------------- the letters ---------------- */

const LEAD = {
  future: 'I am writing to request leave',
  present: 'I am unable to attend classes',
  past: 'I was unable to attend classes',
}

const daysWord = (sp, tense) => {
  const many = sp?.days > 1
  if (tense === 'past') return many ? 'those days' : 'that day'
  return many ? 'these days' : 'the day'
}

/** "on 8 December 2026, as I have to ..." or "for three days, from ..., due to fever" */
function whenWhy(sp, r) {
  const when = sp ? sp.when : miss('date', 'start')
  const gap = sp?.days > 1 ? ', ' : ' '
  if (!r) return [when, gap, 'due to ', miss('reason', 'reason')]
  if (r.kind === 'clause') return [when, ', as ', r.text]
  return [when, gap, 'due to ', r.text]
}

/** The dates of a letter, or why they can't be used. */
function dates(d, today) {
  const s = span(d.start, d.end, today)
  const sp = s && !s.error ? s : null
  return { sp, error: s?.error, tense: sp?.tense ?? 'future', dateBit: sp ? sp.dates : miss('date', 'start') }
}

const BUILDERS = {
  leave(d, { today }) {
    const { sp, error, tense, dateBit } = dates(d, today)
    return {
      error,
      subject: parts('Request for leave ', dateBit),
      body: [
        parts(
          LEAD[tense], ' ', whenWhy(sp, reasonPhrase(d.reason, tense)), '. ',
          `I will make sure to cover the portions I ${tense === 'past' ? 'missed' : 'miss'}. `,
          `I kindly request you to grant me leave for ${daysWord(sp, tense)}.`,
        ),
      ],
    }
  },

  medical(d, { today }) {
    const { sp, error, tense, dateBit } = dates(d, today)
    const past = tense === 'past'
    const certificate = !d.cert
      ? ''
      : past
        ? 'I have enclosed my medical certificate for your reference. '
        : 'I will submit my medical certificate when I return to college. '
    return {
      error,
      subject: parts('Request for medical leave ', dateBit),
      body: [
        parts(
          tense === 'future' ? 'I am writing to request medical leave' : LEAD[tense], ' ',
          sp ? sp.when : miss('date', 'start'), ', ',
          past ? 'as I was suffering from ' : 'as I am suffering from ',
          illnessPhrase(d.illness) || miss('illness', 'illness'), '. ',
          certificate,
          `I will catch up on the portions I ${past ? 'missed' : 'miss'}. `,
          `I kindly request you to grant me leave for ${daysWord(sp, tense)}.`,
        ),
      ],
    }
  },

  od(d, { today }) {
    const { sp, error, tense, dateBit } = dates(d, today)
    const kind = OD_KINDS.includes(d.kind) && d.kind !== 'other' ? d.kind : ''
    const org = tidy(d.org).replace(/\.$/, '')
    const event = parts(
      need(d.event, 'event name', 'event'),
      kind && `, ${aOrAn(kind)} ${kind}`,
      org && `${kind ? '' : ','} organised by ${org}`,
      venuePhrase(d.venue) && ` ${venuePhrase(d.venue)}`,
    )
    const lead = { future: 'I am writing to request On Duty (OD)', present: LEAD.present, past: LEAD.past }[tense]
    const why = { future: 'as I will be taking part in ', present: 'as I am taking part in ', past: 'as I took part in ' }[tense]
    const proof = tense === 'past'
      ? d.cert ? 'I have enclosed a copy of my participation certificate. ' : ''
      : 'I will submit my participation certificate after the event. '
    return {
      error,
      subject: parts('Request for On Duty (OD) ', dateBit),
      body: [
        parts(lead, ' ', sp ? sp.when : miss('date', 'start'), ', ', why, event, '.'),
        parts(proof, `I kindly request you to grant me OD for ${daysWord(sp, tense)}.`),
      ],
    }
  },

  idcard(d, { today }) {
    if (d.what === 'damaged') {
      return {
        subject: parts('Request for a duplicate ID card'),
        body: [
          parts('I am writing to inform you that my college ID card has been damaged, and the details on it are no longer clear.'),
          parts('I kindly request you to issue me a duplicate ID card. I will hand over the damaged card and pay the required fee.'),
        ],
      }
    }
    const day = parseISO(d.date)
    const now = parseISO(today)
    const error = day && now && day.t > now.t ? 'That date has not come yet.' : undefined
    const where = placePhrase(d.place)
    const detail = parts(day && !error && ` on ${fmtDate(day)}`, where && ` ${where}`)
    return {
      error,
      subject: parts('Request for a duplicate ID card'),
      body: [
        parts(
          'I am writing to inform you that ',
          detail.length ? parts('I lost my college ID card', detail, '.') : 'I have lost my college ID card.',
          ' I searched for it everywhere but could not find it.',
        ),
        parts('I kindly request you to issue me a duplicate ID card. I am ready to pay the required fee.'),
      ],
    }
  },

  complaint(d) {
    const topic = topicPhrase(d.topic) || miss('the problem', 'topic')
    const details = sentence(d.details)
    const since = sincePhrase(d.since)
    return {
      subject: parts('Complaint regarding ', topic),
      body: [
        parts(
          'I am writing to bring to your notice the problem of ', topic, '.',
          details && ` ${details}`,
          since && ` ${since}`,
          ' This is causing a lot of inconvenience to the students.',
        ),
        parts('I kindly request you to ', askPhrase(d.ask), '.'),
      ],
    }
  },

  bonafide(d, { me, today }) {
    const p = PURPOSES.find((x) => x.id === d.purpose)
    const purpose = !p ? miss('purpose', 'purpose') : p.id === 'other' ? otherPurpose(d.other) || miss('purpose', 'other') : p.phrase
    return {
      subject: parts('Request for a bonafide certificate'),
      body: [
        parts('I am studying in ', classPhrase(me), ' at ', need(me.college, 'college', 'college'), ` in the academic year ${academicYear(today)}.`),
        parts('I kindly request you to issue me a bonafide certificate, as I need it ', purpose, '.'),
      ],
    }
  },
}

function collectMissing(L) {
  const seen = new Map()
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk)
    if (x && typeof x === 'object' && !seen.has(x.m)) seen.set(x.m, x.f)
  }
  walk([L.from, L.to, L.subject, L.body, L.sign])
  return [...seen].map(([label, field]) => ({ label, field }))
}

/**
 * Builds a letter.
 *   type:    one of TYPES ids
 *   me:      { name, reg, year, course, dept, section, college, city }
 *   details: the fields for this letter type, plus recipient
 *   addr:    'Sir' | 'Madam' | 'Sir/Madam'
 *   today:   'YYYY-MM-DD'
 * Returns the letter's parts, a list of what is still missing, and an
 * error message when the details don't make sense (like dates in the wrong order).
 */
export function buildLetter({ type, me = {}, details = {}, addr = 'Sir', today }) {
  const kind = BUILDERS[type] ? type : 'leave'
  const options = TYPE_RECIPIENTS[kind]
  const who = options.includes(details.recipient) ? details.recipient : options[0]
  const { subject, body, error } = BUILDERS[kind](details, { me, today })
  const L = {
    type: kind,
    recipient: who,
    from: fromLines(me),
    to: toLines(who, me),
    date: fmtISO(today),
    subject,
    salutation: `Respected ${ADDRESS.includes(addr) ? addr : 'Sir'},`,
    body,
    closing: ['Thanking you,', 'Yours sincerely,'],
    sign: [parts(need(me.name, 'your name', 'name'))],
    error,
  }
  L.missing = collectMissing(L)
  return L
}

/* ---------------- plain text ---------------- */

export const flat = (ps) => ps.map((p) => (typeof p === 'string' ? p : `[${p.m}]`)).join('')

/** Address lines the Indian way: a comma after each line and a full stop after the last. */
export function punctuate(lines) {
  const last = lines.length - 1
  return lines.map((line, i) => {
    const out = [...line]
    const end = out.length - 1
    if (typeof out[end] === 'string') out[end] = out[end].replace(/[\s.,]+$/, '')
    return parts(out, i === last ? '.' : ',')
  })
}

const block = (title, lines) => [`${title},`, ...punctuate(lines).map(flat)].join('\n')

/** The whole letter as plain text, for copying and sharing. */
export function toText(L) {
  return [
    block('From', L.from),
    block('To', L.to),
    `Date: ${L.date}`,
    `Subject: ${flat(L.subject)}`,
    L.salutation,
    ...L.body.map(flat),
    L.closing[0],
    [L.closing[1], ...L.sign.map(flat)].join('\n'),
  ].join('\n\n')
}

// Timetable logic. Times are "HH:MM" (24h) strings; days use JS numbering (0 = Sunday).

export const DAYS = [
  { n: 1, short: 'Mon', long: 'Monday' },
  { n: 2, short: 'Tue', long: 'Tuesday' },
  { n: 3, short: 'Wed', long: 'Wednesday' },
  { n: 4, short: 'Thu', long: 'Thursday' },
  { n: 5, short: 'Fri', long: 'Friday' },
  { n: 6, short: 'Sat', long: 'Saturday' },
]
export const dayName = (n) => DAYS.find((d) => d.n === n)?.long ?? 'Sunday'

export const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** "14:30" -> "2:30 PM" */
export function fmtTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

/** 95 -> "1 h 35 min", 40 -> "40 min" */
export function fmtDuration(min) {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${m} min`
}

export const sortClasses = (list) => [...list].sort((a, b) => toMin(a.start) - toMin(b.start))

/**
 * Builds today's timeline: classes plus the free gaps between them.
 * Gaps shorter than `minGap` minutes (walking between rooms) are skipped.
 */
export function timeline(classes, minGap = 15) {
  const sorted = sortClasses(classes)
  const out = []
  sorted.forEach((c, i) => {
    if (i > 0) {
      const gap = toMin(c.start) - toMin(sorted[i - 1].end)
      if (gap >= minGap) out.push({ type: 'free', start: sorted[i - 1].end, end: c.start, minutes: gap })
    }
    out.push({ type: 'class', ...c })
  })
  return out
}

/**
 * What's happening right now.
 * Returns one of:
 *  { state: 'none' }                              no classes today
 *  { state: 'before' | 'free', next, minutes, freeMinutes? }
 *  { state: 'class', current, next?, freeAfter? }
 *  { state: 'done', last }
 * `minutes` is the time until the next class starts.
 */
export function now(classes, nowMin) {
  const sorted = sortClasses(classes)
  if (sorted.length === 0) return { state: 'none' }

  const current = sorted.find((c) => toMin(c.start) <= nowMin && nowMin < toMin(c.end))
  if (current) {
    const next = sorted.find((c) => toMin(c.start) >= toMin(current.end))
    const freeAfter = next ? toMin(next.start) - toMin(current.end) : null
    return { state: 'class', current, next, freeAfter, minutesLeft: toMin(current.end) - nowMin }
  }

  const next = sorted.find((c) => toMin(c.start) > nowMin)
  if (!next) return { state: 'done', last: sorted[sorted.length - 1] }

  const isFirst = next === sorted[0]
  return { state: isFirst ? 'before' : 'free', next, minutes: toMin(next.start) - nowMin }
}

/** How urgent the next class is, for the mascot. */
export function urgency(minutes) {
  if (minutes <= 5) return 'hurry'
  if (minutes <= 15) return 'soon'
  return 'chill'
}

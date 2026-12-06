// Core attendance math. Thresholds are whole-number percentages (75 = 75%)
// so all calculations stay in integers and avoid floating-point surprises
// like 30 / 0.75 = 39.99999.

/** Current attendance as a percentage, or null when no classes have been held. */
export function percentage(attended, total) {
  if (total <= 0) return null
  return (attended / total) * 100
}

/**
 * Max classes you can skip in a row and still be at or above the threshold.
 * Derived from: attended / (total + k) >= T/100  =>  k <= (100a - T*t) / T
 */
export function canSkip(attended, total, threshold = 75) {
  if (threshold <= 0) return Infinity
  const k = Math.floor((100 * attended - threshold * total) / threshold)
  return Math.max(0, k)
}

/**
 * Min classes you must attend in a row to reach the threshold.
 * Derived from: (a + n) / (t + n) >= T/100  =>  n >= (T*t - 100a) / (100 - T)
 * Returns Infinity when the threshold is 100% and you have already missed one.
 */
export function mustAttend(attended, total, threshold = 75) {
  if (100 * attended >= threshold * total) return 0
  if (threshold >= 100) return Infinity
  return Math.ceil((threshold * total - 100 * attended) / (100 - threshold))
}

/** Attendance percentage after attending `attend` more and skipping `skip` more classes. */
export function projectedPercentage(attended, total, attend = 0, skip = 0) {
  return percentage(attended + attend, total + attend + skip)
}

/** One-call summary used by the UI. */
export function status(attended, total, threshold = 75) {
  const pct = percentage(attended, total)
  const safe = total === 0 || 100 * attended >= threshold * total
  return {
    percentage: pct,
    safe,
    canSkip: safe ? canSkip(attended, total, threshold) : 0,
    mustAttend: safe ? 0 : mustAttend(attended, total, threshold),
  }
}

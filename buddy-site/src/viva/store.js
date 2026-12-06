// Everything Viva Buddy remembers lives in this browser (localStorage).
// No accounts: your history never leaves the device.
import { useCallback, useSyncExternalStore } from 'react'

const PREFIX = 'viva.'
const EVENT = 'viva-store'

export const KEYS = {
  topic: 'topic', // {subjectId, expId, subject, experiment, aim, custom, manual}
  sessions: 'sessions', // finished practice, newest first
  live: 'live', // a Professor Mode viva in progress
  settings: 'settings',
  doc: 'doc', // the uploaded lab manual (text only)
}

export const DEFAULT_SETTINGS = { level: 'normal', total: 5, rapidCount: 10, timer: true, seconds: 30 }
export const MAX_SESSIONS = 60
export const MAX_DOC_CHARS = 200000

const cache = new Map()

export function read(key, fallback) {
  if (cache.has(key)) return cache.get(key) ?? fallback
  let value = null
  try {
    const raw = localStorage.getItem(PREFIX + key)
    value = raw == null ? null : JSON.parse(raw)
  } catch {
    value = null
  }
  cache.set(key, value)
  return value ?? fallback
}

/** Save a value. Returns false if the browser refused (storage full or blocked). */
export function write(key, value) {
  cache.set(key, value ?? null)
  let ok = true
  try {
    if (value == null) localStorage.removeItem(PREFIX + key)
    else localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    ok = false
  }
  dispatchEvent(new CustomEvent(EVENT, { detail: key }))
  return ok
}

function subscribe(fn) {
  const onStorage = (e) => {
    if (e.key?.startsWith(PREFIX)) cache.delete(e.key.slice(PREFIX.length))
    fn()
  }
  addEventListener(EVENT, fn)
  addEventListener('storage', onStorage)
  return () => {
    removeEventListener(EVENT, fn)
    removeEventListener('storage', onStorage)
  }
}

/** Like useState, but saved in this browser and shared between components. */
export function useStored(key, fallback = null) {
  const value = useSyncExternalStore(subscribe, () => read(key, null))
  const set = useCallback((next) => write(key, typeof next === 'function' ? next(read(key, fallback)) : next), [key, fallback])
  return [value ?? fallback, set]
}

export function useSettings() {
  const [s, set] = useStored(KEYS.settings, DEFAULT_SETTINGS)
  return [{ ...DEFAULT_SETTINGS, ...s }, (patch) => set((old) => ({ ...DEFAULT_SETTINGS, ...old, ...patch }))]
}

export function saveSession(session) {
  const all = read(KEYS.sessions, [])
  write(KEYS.sessions, [session, ...all.filter((s) => s.id !== session.id)].slice(0, MAX_SESSIONS))
}

export function updateSession(id, patch) {
  write(
    KEYS.sessions,
    read(KEYS.sessions, []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
  )
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

export function clearAll() {
  Object.values(KEYS).forEach((k) => write(k, null))
}

// ---------- numbers for the dashboard ----------

/** Professor scores are 0..10 per answer; Rapid Fire is got-it / missed. Both become 0..100. */
export function sessionScore(s) {
  if (!s.turns?.length) return 0
  if (s.mode === 'rapid') return Math.round((100 * s.turns.filter((t) => t.got).length) / s.turns.length)
  return Math.round((10 * s.turns.reduce((n, t) => n + (t.score ?? 0), 0)) / s.turns.length)
}

export function stats(sessions) {
  const scored = sessions.filter((s) => s.turns?.length)
  const recent = scored.slice(0, 5)
  const avg = recent.length ? Math.round(recent.reduce((n, s) => n + sessionScore(s), 0) / recent.length) : null
  const byTopic = new Map()
  for (const s of scored) {
    const t = byTopic.get(s.experiment) ?? { experiment: s.experiment, subject: s.subject, scores: [] }
    t.scores.push(sessionScore(s))
    byTopic.set(s.experiment, t)
  }
  const topics = [...byTopic.values()].map((t) => ({ ...t, avg: Math.round(t.scores.reduce((a, b) => a + b, 0) / t.scores.length) }))
  const weak = topics.filter((t) => t.avg < 70).sort((a, b) => a.avg - b.avg).slice(0, 3)
  const days = new Set(scored.map((s) => s.date.slice(0, 10)))
  return { count: scored.length, avg, weak, days: days.size }
}

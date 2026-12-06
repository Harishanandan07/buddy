// Talking to the Viva AI (our /api/viva server function).
import { useEffect, useState } from 'react'

export class AiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

const OFFLINE = 'You seem to be offline. Check your internet and try again.'
const NO_SERVER = 'The AI server could not be reached. If you opened a plain static build, the AI part needs the server function running.'

/** Run one AI action. Throws AiError with a friendly message. */
export async function askAi(action, payload, { signal } = {}) {
  let res
  try {
    res = await fetch('/api/viva', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload }),
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new AiError('network', navigator.onLine === false ? OFFLINE : NO_SERVER)
  }
  let json = null
  try {
    json = await res.json()
  } catch {
    throw new AiError('no_server', NO_SERVER)
  }
  if (!res.ok) {
    if (json?.error === 'not_configured') setStatus({ state: 'off', message: json.message })
    throw new AiError(json?.error ?? 'ai_failed', json?.message ?? 'Something went wrong. Try again.')
  }
  return json
}

// One health check per page load, shared by every component.
let status = null
let pending = null
const listeners = new Set()

function check() {
  pending ??= fetch('/api/viva')
    .then((r) => r.json())
    .then((j) => (j.configured ? { state: 'ready', model: j.model } : { state: 'off', message: j.message }))
    .catch(() => ({ state: 'unreachable', message: NO_SERVER }))
    .then((s) => setStatus(s))
  return pending
}

function setStatus(s) {
  status = s
  listeners.forEach((fn) => fn(s))
  return s
}

/** {state: 'checking' | 'ready' | 'off' | 'unreachable', message?} */
export function useAiStatus() {
  const [s, setS] = useState(status ?? { state: 'checking' })
  useEffect(() => {
    listeners.add(setS)
    if (status) setS(status)
    else check()
    return () => listeners.delete(setS)
  }, [])
  return s
}

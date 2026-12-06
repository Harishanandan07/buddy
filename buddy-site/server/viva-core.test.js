import { describe, expect, it } from 'vitest'
import { CredentialsError } from '@anthropic-ai/sdk'
import { MODEL, handleViva, rateLimit, runAction } from './viva-core.js'

// A stand-in for the Anthropic client that records the request and returns `reply`.
function fakeClient(reply, stop = 'end_turn') {
  const calls = []
  return {
    calls,
    beta: {
      messages: {
        create: async (req) => {
          calls.push(req)
          return { stop_reason: stop, content: [{ type: 'text', text: JSON.stringify(reply) }] }
        },
      },
    },
  }
}

const turn = { verdict: 'correct', score: 14, feedback: 'Good.', ideal: 'LIFO.', nextQuestion: 'What is overflow?', nextKind: 'concept' }

describe('runAction', () => {
  it('calls Claude Opus 5.5 with fallbacks and a JSON schema', async () => {
    const client = fakeClient(turn)
    const out = await runAction('professor', { subject: 'DS', experiment: 'Stack', total: 5, turns: [{ q: 'What is a stack?', a: 'LIFO', answered: true }] }, client)
    const req = client.calls[0]
    expect(req.model).toBe(MODEL)
    expect(req.model).toBe('claude-opus-5-5')
    expect(req.fallbacks).toBe('default')
    expect(req.betas).toContain('server-side-fallback-2026-07-01')
    expect(req.output_config.format.type).toBe('json_schema')
    expect(req.messages[0].content).toContain('Grade the student')
    expect(out.score).toBe(10) // clamped to 0..10
  })

  it('asks the first question when there is no history', async () => {
    const client = fakeClient({ ...turn, verdict: 'none', score: 0 })
    await runAction('professor', { subject: 'DS', experiment: 'Stack', total: 5, turns: [] }, client)
    expect(client.calls[0].messages[0].content).toContain('There is no answer to grade')
    expect(client.calls[0].messages[0].content).toContain('Ask question 1 of 5')
  })

  it('ends the viva after the last answer', async () => {
    const client = fakeClient(turn)
    const turns = Array.from({ length: 3 }, (_, i) => ({ q: `Q${i}`, a: 'x', answered: true }))
    await runAction('professor', { subject: 'DS', experiment: 'Stack', total: 3, turns }, client)
    expect(client.calls[0].messages[0].content).toContain('The viva is over')
  })

  it('keeps the manual inside tags and demands grounding', async () => {
    const client = fakeClient({ questions: [], missing: '' })
    await runAction('questions', { context: 'Aim: verify Ohm law', count: 5 }, client)
    const p = client.calls[0].messages[0].content
    expect(p).toContain('<manual>\nAim: verify Ohm law\n</manual>')
    expect(p).toContain('use ONLY facts stated in the manual')
  })

  it('rejects a missing topic before calling Claude', async () => {
    const client = fakeClient({})
    await expect(runAction('explain', { topic: '  ' }, client)).rejects.toThrow('Topic is missing')
    expect(client.calls).toHaveLength(0)
  })

  it('reports a refusal instead of reading content', async () => {
    await expect(runAction('explain', { topic: 'Stack' }, fakeClient({}, 'refusal'))).rejects.toMatchObject({ status: 422 })
  })
})

describe('handleViva', () => {
  it('returns 503 not_configured when there is no key', async () => {
    const client = { beta: { messages: { create: async () => { throw new CredentialsError('no key') } } } }
    const out = await handleViva({ method: 'POST', body: { action: 'explain', topic: 'Stack' }, ip: 'a' }, { client, store: new Map() })
    expect(out.status).toBe(503)
    expect(out.json.error).toBe('not_configured')
  })

  it('rejects unknown actions and non-JSON bodies', async () => {
    expect((await handleViva({ method: 'POST', body: { action: 'hack' } }, { store: new Map() })).status).toBe(400)
    expect((await handleViva({ method: 'POST', body: 'text' }, { store: new Map() })).status).toBe(400)
    expect((await handleViva({ method: 'DELETE' })).status).toBe(405)
  })
})

describe('rateLimit', () => {
  it('blocks after the limit and frees up after the window', () => {
    const store = new Map()
    const limit = { windowMs: 1000, max: 2 }
    expect(rateLimit('ip', 0, store, limit).ok).toBe(true)
    expect(rateLimit('ip', 10, store, limit).ok).toBe(true)
    const third = rateLimit('ip', 20, store, limit)
    expect(third.ok).toBe(false)
    expect(third.retryAfter).toBe(1)
    expect(rateLimit('other', 20, store, limit).ok).toBe(true)
    expect(rateLimit('ip', 1001, store, limit).ok).toBe(true)
  })
})

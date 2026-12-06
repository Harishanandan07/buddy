import { describe, it, expect } from 'vitest'
import { percentage, canSkip, mustAttend, projectedPercentage, status } from './attendance'

describe('percentage', () => {
  it('returns null when no classes were held', () => {
    expect(percentage(0, 0)).toBeNull()
  })
  it('computes the ratio', () => {
    expect(percentage(30, 40)).toBe(75)
  })
})

describe('canSkip', () => {
  it('30 of 36 at 75% -> can skip 4', () => {
    expect(canSkip(30, 36)).toBe(4)
    // check: 30/40 = 75% (ok), 30/41 < 75% (not ok)
  })
  it('exactly at threshold -> 0', () => {
    expect(canSkip(30, 40)).toBe(0)
  })
  it('below threshold -> 0, never negative', () => {
    expect(canSkip(20, 30)).toBe(0)
  })
  it('respects a custom threshold', () => {
    expect(canSkip(40, 45, 80)).toBe(5) // 40/50 = 80%
  })
})

describe('mustAttend', () => {
  it('20 of 30 at 75% -> attend 10', () => {
    expect(mustAttend(20, 30)).toBe(10) // 30/40 = 75%
  })
  it('already safe -> 0', () => {
    expect(mustAttend(30, 36)).toBe(0)
  })
  it('100% threshold after a miss is impossible', () => {
    expect(mustAttend(9, 10, 100)).toBe(Infinity)
  })
})

describe('projectedPercentage', () => {
  it('projects future attendance', () => {
    expect(projectedPercentage(20, 30, 10, 0)).toBe(75)
  })
})

describe('status', () => {
  it('treats a fresh subject as safe', () => {
    expect(status(0, 0)).toMatchObject({ safe: true, canSkip: 0, mustAttend: 0 })
  })
  it('flags a subject below threshold', () => {
    expect(status(20, 30)).toMatchObject({ safe: false, mustAttend: 10 })
  })
})

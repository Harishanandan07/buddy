import { describe, expect, it } from 'vitest'
import { SUBJECTS, experimentById, pickCards } from './bank.js'

describe('question bank', () => {
  it('has complete experiments', () => {
    expect(SUBJECTS.length).toBe(5)
    for (const s of SUBJECTS) {
      expect(s.experiments.length).toBeGreaterThanOrEqual(3)
      for (const e of s.experiments) {
        expect(e.cards.length, e.name).toBeGreaterThanOrEqual(7)
        for (const c of e.cards) expect(c.q && c.a, c.q).toBeTruthy()
        expect(e.last.definitions.length).toBeGreaterThan(0)
        expect(e.last.formulas.length).toBeGreaterThan(0)
        expect(e.last.precautions.length).toBeGreaterThan(0)
      }
    }
  })

  it('has unique ids', () => {
    const ids = SUBJECTS.flatMap((s) => s.experiments.map((e) => `${s.id}/${e.id}`))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('finds experiments by id', () => {
    expect(experimentById('os', 'banker').name).toBe("Banker's algorithm")
    expect(experimentById('os', 'nope')).toBeUndefined()
  })

  it('picks the experiment first, then tops up from the subject, without repeats', () => {
    const cards = pickCards('ds', 'stack', 10)
    expect(cards).toHaveLength(10)
    expect(cards.slice(0, 8).every((c) => c.exp === 'Stack using an array')).toBe(true)
    expect(new Set(cards.map((c) => c.q)).size).toBe(10)
  })

  it('caps at what the subject has', () => {
    expect(pickCards('ds', 'stack', 50).length).toBe(22)
    expect(pickCards('zz', null, 5)).toEqual([])
  })
})

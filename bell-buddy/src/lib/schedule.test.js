import { describe, it, expect } from 'vitest'
import { toMin, fmtTime, fmtDuration, timeline, now, urgency } from './schedule'

const monday = [
  { id: 'b', subject: 'DBMS', start: '10:00', end: '10:50', room: '204' },
  { id: 'a', subject: 'OS', start: '09:00', end: '09:50', room: '101' },
  { id: 'c', subject: 'CN', start: '13:30', end: '14:20', room: 'Lab 2' },
]

describe('formatting', () => {
  it('converts times', () => {
    expect(toMin('13:30')).toBe(810)
    expect(fmtTime('13:30')).toBe('1:30 PM')
    expect(fmtTime('00:05')).toBe('12:05 AM')
    expect(fmtTime('12:00')).toBe('12:00 PM')
  })
  it('formats durations', () => {
    expect(fmtDuration(40)).toBe('40 min')
    expect(fmtDuration(60)).toBe('1 h')
    expect(fmtDuration(160)).toBe('2 h 40 min')
  })
})

describe('timeline', () => {
  it('sorts classes and inserts free gaps', () => {
    const t = timeline(monday)
    expect(t.map((x) => x.type)).toEqual(['class', 'class', 'free', 'class'])
    expect(t[2]).toMatchObject({ start: '10:50', end: '13:30', minutes: 160 })
  })
  it('ignores tiny gaps between back-to-back classes', () => {
    // 9:50 -> 10:00 is only a 10-minute walk between rooms, not a free period
    expect(timeline(monday).filter((x) => x.type === 'free')).toHaveLength(1)
  })
})

describe('now', () => {
  it('no classes', () => expect(now([], 600).state).toBe('none'))
  it('before the first class', () => {
    expect(now(monday, toMin('08:30'))).toMatchObject({ state: 'before', minutes: 30 })
  })
  it('in class, with free time after', () => {
    const r = now(monday, toMin('10:20'))
    expect(r.state).toBe('class')
    expect(r.current.subject).toBe('DBMS')
    expect(r.freeAfter).toBe(160)
    expect(r.minutesLeft).toBe(30)
  })
  it('free period between classes', () => {
    expect(now(monday, toMin('11:00'))).toMatchObject({ state: 'free', minutes: 150 })
  })
  it('class end time is exclusive', () => {
    expect(now(monday, toMin('09:50')).state).toBe('free')
  })
  it('done for the day', () => {
    expect(now(monday, toMin('15:00')).state).toBe('done')
  })
})

describe('urgency', () => {
  it('buckets minutes', () => {
    expect(urgency(3)).toBe('hurry')
    expect(urgency(12)).toBe('soon')
    expect(urgency(40)).toBe('chill')
  })
})

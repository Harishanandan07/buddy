import { describe, expect, it } from 'vitest'
import {
  academicYear,
  askPhrase,
  buildLetter,
  flat,
  lowerFirst,
  placePhrase,
  reasonPhrase,
  sincePhrase,
  span,
  toText,
} from './letters'

const today = '2026-12-06'
const me = {
  name: 'Harish A',
  reg: '7376231CS145',
  year: 'II',
  course: 'B.Tech',
  dept: 'CSE',
  section: 'a',
  college: 'Sri Example Institute of Technology',
  city: 'Chennai',
}
const body = (L) => L.body.map(flat)

describe('span', () => {
  it('reads a single day', () => {
    expect(span('2026-12-08', '', today)).toMatchObject({ days: 1, dates: 'on 8 December 2026', when: 'on 8 December 2026', tense: 'future' })
  })

  it('reads a range in one month', () => {
    expect(span('2026-12-08', '2026-12-10', today)).toMatchObject({
      days: 3,
      dates: 'from 8 to 10 December 2026',
      when: 'for three days, from 8 to 10 December 2026',
    })
  })

  it('reads ranges across months and years', () => {
    expect(span('2026-11-28', '2026-12-02', today).dates).toBe('from 28 November to 2 December 2026')
    expect(span('2026-12-30', '2027-01-02', today)).toMatchObject({ days: 4, dates: 'from 30 December 2026 to 2 January 2027' })
  })

  it('knows past, present and future', () => {
    expect(span('2026-12-01', '2026-12-02', today).tense).toBe('past')
    expect(span('2026-12-05', '2026-12-07', today).tense).toBe('present')
    expect(span('2026-12-06', '', today).tense).toBe('present')
    expect(span('2026-12-07', '', today).tense).toBe('future')
  })

  it('flags a last day before the first day', () => {
    expect(span('2026-12-10', '2026-12-08', today).error).toMatch(/before/)
    expect(span('', '', today)).toBeNull()
  })
})

describe('reasonPhrase', () => {
  it('keeps noun phrases for "due to"', () => {
    expect(reasonPhrase('Fever')).toEqual({ kind: 'noun', text: 'fever' })
    expect(reasonPhrase('Diwali celebrations.')).toEqual({ kind: 'noun', text: 'Diwali celebrations' })
    expect(reasonPhrase("for my sister's wedding")).toEqual({ kind: 'noun', text: "my sister's wedding" })
  })

  it('turns clauses into "as ..." reasons', () => {
    expect(reasonPhrase("because i have to attend my cousin's wedding").text).toBe("I have to attend my cousin's wedding")
    expect(reasonPhrase('My grandmother passed away')).toEqual({ kind: 'clause', text: 'my grandmother passed away' })
    expect(reasonPhrase('not feeling well').text).toBe('I am not feeling well')
  })

  it('follows the tense of the dates', () => {
    expect(reasonPhrase('To attend a family function', 'future').text).toBe('I have to attend a family function')
    expect(reasonPhrase('To attend a family function', 'past').text).toBe('I had to attend a family function')
    expect(reasonPhrase('going to my native place', 'past').text).toBe('I had gone to my native place')
    expect(reasonPhrase('going to my native place').text).toBe('I am going to my native place')
  })
})

describe('little grammar helpers', () => {
  it('lower-cases only plain capitalised words', () => {
    expect(lowerFirst('Fever')).toBe('fever')
    expect(lowerFirst('A family function')).toBe('a family function')
    expect(lowerFirst('Wi-Fi problems')).toBe('Wi-Fi problems')
    expect(lowerFirst('NCC camp')).toBe('NCC camp')
    expect(lowerFirst("I'm sick")).toBe("I'm sick")
    expect(lowerFirst('Pongal holidays')).toBe('Pongal holidays')
  })

  it('places lost things sensibly', () => {
    expect(placePhrase('College bus')).toBe('in the college bus')
    expect(placePhrase('near the canteen')).toBe('near the canteen')
    expect(placePhrase('Koyambedu bus stand')).toBe('at Koyambedu bus stand')
    expect(placePhrase('My hostel room')).toBe('in my hostel room')
    expect(placePhrase('main gate')).toBe('at the main gate')
  })

  it('cleans up what a complaint asks for', () => {
    expect(askPhrase('Please kindly repair the water pump ASAP')).toBe('repair the water pump as soon as possible')
    expect(askPhrase('fix the fans.')).toBe('fix the fans at the earliest')
    expect(askPhrase('')).toBe('look into this matter and take the necessary action at the earliest')
  })

  it('says how long a problem has gone on', () => {
    expect(sincePhrase('two weeks')).toBe('This has been going on for two weeks.')
    expect(sincePhrase('last Monday')).toBe('This has been going on since last Monday.')
    expect(sincePhrase('Past month')).toBe('This has been going on for the past month.')
    expect(sincePhrase('since the start of the semester')).toBe('This has been going on since the start of the semester.')
    expect(sincePhrase('')).toBe('')
  })

  it('works out the academic year', () => {
    expect(academicYear('2026-12-06')).toBe('2026–27')
    expect(academicYear('2027-03-01')).toBe('2026–27')
    expect(academicYear('2027-06-15')).toBe('2027–28')
  })
})

describe('buildLetter', () => {
  it('writes a complete leave letter', () => {
    const L = buildLetter({
      type: 'leave',
      me,
      details: { start: '2026-12-08', end: '2026-12-10', reason: "To attend my sister's wedding", recipient: 'advisor' },
      addr: 'Sir',
      today,
    })
    expect(L.missing).toEqual([])
    expect(toText(L)).toBe(`From,
Harish A,
Reg. No. 7376231CS145,
II Year B.Tech CSE - A,
Sri Example Institute of Technology,
Chennai.

To,
The Class Advisor,
II Year B.Tech CSE - A,
Sri Example Institute of Technology,
Chennai.

Date: 6 December 2026

Subject: Request for leave from 8 to 10 December 2026

Respected Sir,

I am writing to request leave for three days, from 8 to 10 December 2026, as I have to attend my sister's wedding. I will make sure to cover the portions I miss. I kindly request you to grant me leave for these days.

Thanking you,

Yours sincerely,
Harish A`)
  })

  it('switches to the past tense for days already gone', () => {
    const L = buildLetter({ type: 'leave', me, details: { start: '2026-12-01', end: '2026-12-02', reason: 'Fever' }, today })
    expect(body(L)).toEqual([
      'I was unable to attend classes for two days, from 1 to 2 December 2026, due to fever. I will make sure to cover the portions I missed. I kindly request you to grant me leave for those days.',
    ])
  })

  it('lists what is missing, in reading order', () => {
    const L = buildLetter({ type: 'leave', today })
    expect(L.missing.map((m) => m.label)).toEqual(['your name', 'register number', 'year', 'department', 'college', 'date', 'reason'])
    expect(toText(L)).toContain('I am writing to request leave [date] due to [reason].')
  })

  it('reports dates in the wrong order', () => {
    const L = buildLetter({ type: 'medical', me, details: { start: '2026-12-10', end: '2026-12-08', illness: 'fever' }, today })
    expect(L.error).toMatch(/before/)
    expect(L.missing.map((m) => m.label)).toContain('date')
  })

  it('writes a medical leave letter with a certificate', () => {
    const L = buildLetter({ type: 'medical', me, details: { start: '2026-12-03', illness: 'Suffering from viral fever', cert: true }, today })
    expect(body(L)[0]).toBe(
      'I was unable to attend classes on 3 December 2026, as I was suffering from viral fever. I have enclosed my medical certificate for your reference. I will catch up on the portions I missed. I kindly request you to grant me leave for that day.',
    )
  })

  it('writes an OD letter to the HOD', () => {
    const L = buildLetter({
      type: 'od',
      me,
      details: { event: 'Smart India Hackathon', kind: 'hackathon', org: 'AICTE', venue: 'IIT Madras', start: '2026-12-10', end: '2026-12-11' },
      today,
    })
    expect(L.to.map(flat)).toEqual(['The Head of the Department', 'Department of CSE', 'Sri Example Institute of Technology', 'Chennai'])
    expect(body(L)).toEqual([
      'I am writing to request On Duty (OD) for two days, from 10 to 11 December 2026, as I will be taking part in Smart India Hackathon, a hackathon organised by AICTE at IIT Madras.',
      'I will submit my participation certificate after the event. I kindly request you to grant me OD for these days.',
    ])
  })

  it('writes a lost ID card letter', () => {
    const L = buildLetter({ type: 'idcard', me, details: { what: 'lost', date: '2026-12-03', place: 'library' }, today })
    expect(flat(L.subject)).toBe('Request for a duplicate ID card')
    expect(body(L)[0]).toBe(
      'I am writing to inform you that I lost my college ID card on 3 December 2026 in the library. I searched for it everywhere but could not find it.',
    )
    const plain = buildLetter({ type: 'idcard', me, details: {}, today })
    expect(body(plain)[0]).toContain('I have lost my college ID card.')
  })

  it('writes a complaint to the warden', () => {
    const L = buildLetter({
      type: 'complaint',
      me,
      details: { topic: 'Irregular water supply in Block C', details: 'water comes only for an hour in the morning', since: 'two weeks', ask: 'please fix the pump', recipient: 'warden' },
      addr: 'Madam',
      today,
    })
    expect(L.salutation).toBe('Respected Madam,')
    expect(flat(L.subject)).toBe('Complaint regarding irregular water supply in Block C')
    expect(body(L)).toEqual([
      'I am writing to bring to your notice the problem of irregular water supply in Block C. Water comes only for an hour in the morning. This has been going on for two weeks. This is causing a lot of inconvenience to the students.',
      'I kindly request you to fix the pump at the earliest.',
    ])
  })

  it('writes a bonafide request', () => {
    const L = buildLetter({ type: 'bonafide', me, details: { purpose: 'bank' }, today })
    expect(body(L)).toEqual([
      'I am studying in II Year B.Tech CSE (Section A) at Sri Example Institute of Technology in the academic year 2026–27.',
      'I kindly request you to issue me a bonafide certificate, as I need it to open a bank account.',
    ])
  })

  it('falls back to the usual recipient', () => {
    const L = buildLetter({ type: 'bonafide', me, details: { purpose: 'other', other: 'Scholarship from the state government', recipient: 'warden' }, today })
    expect(L.recipient).toBe('principal')
    expect(body(L)[1]).toBe('I kindly request you to issue me a bonafide certificate, as I need it for scholarship from the state government.')
  })
})

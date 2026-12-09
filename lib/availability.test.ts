import { describe, expect, it } from 'vitest'
import {
  generateSlots,
  getClosedRangesForDay,
  getConflictingAppointment,
  getDayOfWeek,
  getOpenRangesForDay,
  isWithinBusinessHours,
  minutesToTime,
  overlapsAppointment,
  timeToMinutes,
  type Shift,
} from './availability'

const shift = (open: string, close: string, closed = false): Shift => ({
  open_time: open,
  close_time: close,
  is_closed: closed,
})

describe('time conversion', () => {
  it('converts HH:mm to minutes and back', () => {
    expect(timeToMinutes('09:30')).toBe(570)
    expect(minutesToTime(570)).toBe('09:30')
    expect(minutesToTime(timeToMinutes('00:05'))).toBe('00:05')
  })
})

describe('getDayOfWeek', () => {
  it('maps Sunday to 7 and Monday to 1', () => {
    expect(getDayOfWeek(new Date(2026, 0, 4))).toBe(7) // Sunday
    expect(getDayOfWeek(new Date(2026, 0, 5))).toBe(1) // Monday
  })
})

describe('getOpenRangesForDay', () => {
  it('skips closed shifts and inverted ranges', () => {
    const ranges = getOpenRangesForDay(
      { 1: [shift('09:00', '13:00'), shift('15:00', '19:00', true), shift('20:00', '18:00')] },
      1
    )
    expect(ranges).toEqual([{ start: 540, end: 780 }])
  })

  it('returns no ranges for a day without shifts', () => {
    expect(getOpenRangesForDay({}, 3)).toEqual([])
  })
})

describe('isWithinBusinessHours', () => {
  const ranges = [{ start: 540, end: 780 }]
  it('includes the opening minute and excludes the closing minute', () => {
    expect(isWithinBusinessHours(540, ranges)).toBe(true)
    expect(isWithinBusinessHours(779, ranges)).toBe(true)
    expect(isWithinBusinessHours(780, ranges)).toBe(false)
  })
})

describe('getClosedRangesForDay', () => {
  it('treats a day without open ranges as fully closed', () => {
    expect(getClosedRangesForDay({}, 2)).toEqual([{ start: 0, end: 1440 }])
  })

  it('returns the gaps around and between open ranges', () => {
    const closed = getClosedRangesForDay(
      { 1: [shift('15:00', '19:00'), shift('09:00', '13:00')] },
      1
    )
    expect(closed).toEqual([
      { start: 0, end: 540 },
      { start: 780, end: 900 },
      { start: 1140, end: 1440 },
    ])
  })
})

describe('overlaps and conflicts', () => {
  const existing = [{ start_min: 600, end_min: 660, client_name: 'María' }]

  it('detects overlapping intervals but not touching ones', () => {
    expect(overlapsAppointment(630, 690, existing)).toBe(true)
    expect(overlapsAppointment(540, 600, existing)).toBe(false)
    expect(overlapsAppointment(660, 720, existing)).toBe(false)
  })

  it('returns the conflicting appointment or null', () => {
    expect(getConflictingAppointment(630, 690, existing)?.client_name).toBe('María')
    expect(getConflictingAppointment(700, 730, existing)).toBeNull()
  })
})

describe('generateSlots', () => {
  it('splits a range into slots and flags occupied ones', () => {
    const slots = generateSlots(30, [{ start: 540, end: 630 }], [{ start_min: 570, end_min: 600 }])
    expect(slots.map((s) => [s.label, s.occupied])).toEqual([
      ['09:00 - 09:30', false],
      ['09:30 - 10:00', true],
      ['10:00 - 10:30', false],
    ])
  })

  it('drops a trailing slot that does not fit in the range', () => {
    expect(generateSlots(60, [{ start: 540, end: 630 }], [])).toHaveLength(1)
  })
})

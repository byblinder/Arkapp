import { describe, expect, it } from 'vitest'
import { calcOvertime, formatOvertime, getWorkingDays } from './overtime'

describe('calcOvertime', () => {
  it('is positive when worked hours exceed the contract', () => {
    expect(calcOvertime(45, 40, 5)).toBe(5)
  })

  it('is negative when under the contracted hours', () => {
    expect(calcOvertime(30, 40, 5)).toBe(-10)
  })

  it('scales the contract by the number of working days', () => {
    expect(calcOvertime(16, 40, 2)).toBe(0)
  })
})

describe('getWorkingDays', () => {
  it('returns 5 for one week', () => {
    expect(getWorkingDays(new Date('2026-01-05'), new Date('2026-01-11'))).toBe(5)
  })

  it('is at least 1 for a single day', () => {
    expect(getWorkingDays(new Date('2026-01-05'), new Date('2026-01-05'))).toBe(1)
  })
})

describe('formatOvertime', () => {
  it.each([
    [2.5, '+2.5h'],
    [-1, '-1.0h'],
    [0.04, '0h'],
    [-0.09, '0h'],
  ])('formats %s as %s', (hours, text) => {
    expect(formatOvertime(hours)).toBe(text)
  })
})

import { describe, expect, it } from 'vitest'
import {
  formatPhoneFull,
  getPhoneForWhatsApp,
  isPhoneValidForSending,
  parsePhoneFull,
  validatePhoneForCountry,
} from './phone'

describe('parsePhoneFull', () => {
  it('splits a number with prefix into country and local digits', () => {
    expect(parsePhoneFull('+34 655 529 662')).toEqual({ country: 'ES', local: '655529662' })
    expect(parsePhoneFull('+49 151 6517 8867')?.country).toBe('DE')
  })

  it('uses the default country when no dial code matches', () => {
    expect(parsePhoneFull('0123456789', 'ES')).toEqual({ country: 'ES', local: '0123456789' })
  })

  // Known bug: any local number that starts with a dial code is parsed as that
  // country (655529662 -> Singapore +65, 912345678 -> India +91). The default
  // country should win when the number has no "+".
  it.fails('treats a Spanish mobile without prefix as a local number', () => {
    expect(parsePhoneFull('655529662', 'ES')).toEqual({ country: 'ES', local: '655529662' })
  })

  it('returns null for empty input without a default country', () => {
    expect(parsePhoneFull('')).toBeNull()
  })
})

describe('formatPhoneFull', () => {
  it('prepends the dial code and strips non digits', () => {
    expect(formatPhoneFull('ES', '655 529 662')).toBe('+34655529662')
  })
})

describe('validatePhoneForCountry', () => {
  it('checks the local length for the country', () => {
    expect(validatePhoneForCountry('ES', '655529662')).toBe(true)
    expect(validatePhoneForCountry('ES', '6555')).toBe(false)
    expect(validatePhoneForCountry('DE', '15165178867')).toBe(true)
  })
})

describe('isPhoneValidForSending', () => {
  it('accepts a valid number and rejects invalid or empty ones', () => {
    expect(isPhoneValidForSending('+34655529662')).toBe(true)
    expect(isPhoneValidForSending('+346555')).toBe(false)
    expect(isPhoneValidForSending('')).toBe(false)
  })
})

describe('getPhoneForWhatsApp', () => {
  it('returns e164, country code and national number as digits', () => {
    expect(getPhoneForWhatsApp('+34 655 529 662')).toEqual({
      e164: '34655529662',
      countryCode: '34',
      national: '655529662',
    })
  })

  it('returns null when there are no digits', () => {
    expect(getPhoneForWhatsApp('')).toBeNull()
  })
})

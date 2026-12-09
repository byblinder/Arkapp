import { describe, expect, it } from 'vitest'
import { getPasswordRequirements, isValidPassword } from './auth-password'

describe('isValidPassword', () => {
  it('requires 8+ characters, an uppercase letter and a digit', () => {
    expect(isValidPassword('Abcdefg1')).toBe(true)
  })

  it.each(['Abc1', 'abcdefg1', 'Abcdefgh'])('rejects %s', (password) => {
    expect(isValidPassword(password)).toBe(false)
  })
})

describe('getPasswordRequirements', () => {
  it('reports each requirement independently', () => {
    const result = Object.fromEntries(getPasswordRequirements('abcdefgh').map((r) => [r.id, r.ok]))
    expect(result).toEqual({ len: true, upper: false, num: false })
  })
})

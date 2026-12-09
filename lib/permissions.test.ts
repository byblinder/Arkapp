import { describe, expect, it } from 'vitest'
import { DEFAULT_MATRIX, PERMISSION_LEVEL_IDS, getDefaultMatrixForDb, mergeWithDefault } from './permissions'

describe('DEFAULT_MATRIX', () => {
  it('defines every permission for every level', () => {
    const keys = Object.keys(DEFAULT_MATRIX.basico)
    for (const level of PERMISSION_LEVEL_IDS) {
      expect(Object.keys(DEFAULT_MATRIX[level]).sort()).toEqual([...keys].sort())
    }
  })

  it('gives the owner level every permission', () => {
    expect(Object.values(DEFAULT_MATRIX.propietario).every(Boolean)).toBe(true)
  })

  it('never gives the basic level more than the owner', () => {
    for (const [key, allowed] of Object.entries(DEFAULT_MATRIX.basico)) {
      if (allowed) expect(DEFAULT_MATRIX.propietario[key as keyof typeof DEFAULT_MATRIX.basico]).toBe(true)
    }
  })
})

describe('mergeWithDefault', () => {
  it('returns a copy of the defaults when the database has nothing', () => {
    const merged = mergeWithDefault('basico', null)
    expect(merged).toEqual(DEFAULT_MATRIX.basico)
    expect(merged).not.toBe(DEFAULT_MATRIX.basico)
  })

  it('applies boolean overrides from the database', () => {
    const merged = mergeWithDefault('basico', { calendar_view: false })
    expect(merged.calendar_view).toBe(false)
  })

  it('ignores non-boolean values and unknown keys', () => {
    const merged = mergeWithDefault('basico', { calendar_view: 'yes' as unknown as boolean, hacker: true })
    expect(merged.calendar_view).toBe(DEFAULT_MATRIX.basico.calendar_view)
    expect('hacker' in merged).toBe(false)
  })
})

describe('getDefaultMatrixForDb', () => {
  it('serializes all permission levels', () => {
    expect(Object.keys(getDefaultMatrixForDb()).sort()).toEqual([...PERMISSION_LEVEL_IDS].sort())
  })
})

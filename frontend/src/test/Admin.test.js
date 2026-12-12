import { describe, expect, it } from 'vitest'
import { toFormDate } from '../pages/Admin'

describe('toFormDate', () => {
  it('uses local time, not UTC', () => {
    // Construct a local-time date; toISOString() gives UTC, so offset timezones would diverge
    const d = new Date(2025, 5, 15, 20, 45) // June 15 2025, 8:45 PM local
    expect(toFormDate(d.toISOString())).toBe('2025-06-15T20:45')
  })

  it('returns empty string for falsy input', () => {
    expect(toFormDate('')).toBe('')
    expect(toFormDate(null)).toBe('')
  })
})

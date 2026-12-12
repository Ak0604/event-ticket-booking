import { describe, expect, it } from 'vitest'
import { formatPrice, formatDateTime } from '../utils/format'

describe('formatPrice', () => {
  it('always shows 2 decimal places for a whole number', () => {
    expect(formatPrice(500)).toMatch(/500\.00/)
  })

  it('always shows 2 decimal places for a fractional amount', () => {
    expect(formatPrice(1799.7)).toMatch(/1,799\.70/)
  })

  it('includes the ₹ symbol', () => {
    expect(formatPrice(100)).toMatch(/₹/)
  })

  it('uses Indian lakh grouping for large numbers', () => {
    // 1,00,000 not 100,000
    expect(formatPrice(100000)).toMatch(/1,00,000/)
  })
})

describe('formatDateTime', () => {
  it('includes day, abbreviated month, and year', () => {
    const d = new Date(2025, 11, 13, 19, 30) // Dec 13 2025 7:30 PM local
    const result = formatDateTime(d.toISOString())
    expect(result).toMatch(/13/)
    expect(result).toMatch(/Dec/)
    expect(result).toMatch(/2025/)
  })

  it('includes hour and minute', () => {
    const d = new Date(2025, 11, 13, 19, 5) // 7:05 PM local
    const result = formatDateTime(d.toISOString())
    expect(result).toMatch(/05/)
  })

  it('does not include seconds', () => {
    const d = new Date(2025, 11, 13, 19, 30, 45)
    expect(formatDateTime(d.toISOString())).not.toMatch(/:\d{2}:\d{2}/)
  })
})

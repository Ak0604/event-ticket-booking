import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import BookingModal from '../components/BookingModal'

vi.mock('../api/client', () => ({
  default: {
    post: vi.fn(),
    interceptors: { request: { use: vi.fn() } },
  },
}))

function makeEvent(overrides = {}) {
  return {
    _id: 'ev1',
    name: 'Test Concert',
    venue: 'City Hall',
    dateTime: new Date(Date.now() + 86400000).toISOString(),
    ticketPrice: 500,
    seatsAvailable: 50,
    ...overrides,
  }
}

describe('BookingModal ticket input', () => {
  it("strips leading zeros: typing '012' shows 12", () => {
    render(<BookingModal event={makeEvent()} onClose={vi.fn()} onSuccess={vi.fn()} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '012' } })
    expect(screen.getByRole('textbox').value).toBe('12')
  })

  it('clamps a value above seatsAvailable to seatsAvailable', () => {
    render(<BookingModal event={makeEvent({ seatsAvailable: 5 })} onClose={vi.fn()} onSuccess={vi.fn()} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '100' } })
    expect(screen.getByRole('textbox').value).toBe('5')
  })

  it('Confirm is disabled when input is empty', () => {
    render(<BookingModal event={makeEvent()} onClose={vi.fn()} onSuccess={vi.fn()} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } })
    expect(screen.getByRole('button', { name: /confirm/i })).toBeDisabled()
  })

  it('Confirm is disabled when value is 0', () => {
    render(<BookingModal event={makeEvent()} onClose={vi.fn()} onSuccess={vi.fn()} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '0' } })
    expect(screen.getByRole('button', { name: /confirm/i })).toBeDisabled()
  })
})

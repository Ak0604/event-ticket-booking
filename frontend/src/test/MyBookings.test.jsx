import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { act } from 'react'

vi.mock('../api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    interceptors: { request: { use: vi.fn() } },
  },
}))

import client from '../api/client'
import MyBookings from '../pages/MyBookings'

function makeBooking(overrides = {}) {
  return {
    _id: 'b1',
    status: 'confirmed',
    tickets: 2,
    totalPrice: 1000,
    bookedAt: new Date().toISOString(),
    event: {
      name: 'Test Concert',
      venue: 'City Hall',
      dateTime: new Date(Date.now() + 86400000).toISOString(), // tomorrow
    },
    ...overrides,
  }
}

describe('Cancel button visibility', () => {
  it('shows Cancel for a confirmed booking with a future event', async () => {
    client.get.mockResolvedValueOnce({ data: [makeBooking()] })
    await act(async () => render(<MemoryRouter><MyBookings /></MemoryRouter>))
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  it('hides Cancel for an already cancelled booking', async () => {
    client.get.mockResolvedValueOnce({ data: [makeBooking({ status: 'cancelled' })] })
    await act(async () => render(<MemoryRouter><MyBookings /></MemoryRouter>))
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })

  it('hides Cancel when the event has already started', async () => {
    client.get.mockResolvedValueOnce({
      data: [makeBooking({ event: { name: 'Old Show', venue: 'Hall', dateTime: new Date(Date.now() - 1000).toISOString() } })],
    })
    await act(async () => render(<MemoryRouter><MyBookings /></MemoryRouter>))
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })
})

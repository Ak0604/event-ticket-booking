import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Events from '../pages/Events'

// Minimal event factory
function makeEvent(overrides = {}) {
  return {
    _id: '1',
    name: 'Test Concert',
    venue: 'City Hall',
    category: 'concert',
    dateTime: new Date(Date.now() + 86400000).toISOString(), // tomorrow
    ticketPrice: 500,
    seatsAvailable: 10,
    ...overrides,
  }
}

// Extract EventCard by rendering Events with a mocked client call
// Instead, import the internal EventCard via its named export — but it's not exported.
// We test through the Events page by mocking the API client.
vi.mock('../api/client', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: [] }),
    interceptors: { request: { use: vi.fn() } },
  },
}))

import client from '../api/client'

// Re-render Events with specific events by overriding the mock per test
import { act } from 'react'

describe('Book button disabled states', () => {
  it('is enabled for a future event with seats', async () => {
    client.get.mockResolvedValueOnce({ data: [makeEvent()] })
    await act(async () => render(<Events onBook={vi.fn()} />))
    expect(screen.getByRole('button', { name: /book/i })).toBeEnabled()
  })

  it('is disabled when sold out', async () => {
    client.get.mockResolvedValueOnce({ data: [makeEvent({ seatsAvailable: 0 })] })
    await act(async () => render(<Events onBook={vi.fn()} />))
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled()
  })

  it('is disabled when event has already started', async () => {
    client.get.mockResolvedValueOnce({ data: [makeEvent({ dateTime: new Date(Date.now() - 1000).toISOString() })] })
    await act(async () => render(<Events onBook={vi.fn()} />))
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled()
  })
})

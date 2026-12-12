import { useState } from 'react'
import client from '../api/client'
import { formatPrice, formatDateTime } from '../utils/format'

export default function BookingModal({ event, onClose, onSuccess }) {
  const [tickets, setTickets] = useState('1')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleTicketsChange(e) {
    const digits = e.target.value.replace(/\D/g, '')
    if (!digits) { setTickets(''); return }
    setTickets(String(Math.min(parseInt(digits, 10), event.seatsAvailable)))
  }

  const ticketsNum = parseInt(tickets, 10) || 0
  const invalid = !tickets || ticketsNum < 1 || ticketsNum > event.seatsAvailable

  async function handleBook() {
    setError('')
    setLoading(true)
    try {
      await client.post(`/events/${event._id}/book`, { tickets: ticketsNum })
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-ink/30 flex items-center justify-center z-50 px-4 py-4" onClick={onClose}>
      <div
        className="bg-surface border border-border rounded-xl shadow-lg w-full max-w-sm max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-5 border-b border-border">
          <h2 className="font-semibold text-ink">{event.name}</h2>
          <p className="text-sm text-soft mt-1">{event.venue} · {formatDateTime(event.dateTime)}</p>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {error && (
            <p className="text-err text-sm mb-4 bg-errbg border border-err/20 p-3 rounded-lg">{error}</p>
          )}

          <label className="block text-sm font-medium text-ink mb-1.5">Number of tickets</label>
          <input
            type="text"
            inputMode="numeric"
            min={1}
            max={event.seatsAvailable}
            value={tickets}
            onChange={handleTicketsChange}
            className="w-full bg-surface border border-border text-ink rounded-lg px-3 py-2.5 text-sm mb-1 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-colors"
          />
          {invalid && (
            <p className="text-xs text-err mb-1">Enter 1 to {event.seatsAvailable} tickets</p>
          )}
          <p className="text-xs text-soft mb-5">
            {event.seatsAvailable} seats available · {formatPrice(event.ticketPrice)} each
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-border gap-2">
            <span className="font-semibold text-ink flex-1 min-w-0 truncate">
              {formatPrice(ticketsNum * event.ticketPrice)}
            </span>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={onClose}
                className="text-sm text-soft hover:text-ink px-3 py-1.5 rounded-lg border border-border hover:border-faint transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleBook}
                disabled={loading || invalid}
                className="bg-accent hover:bg-accenthover disabled:opacity-50 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors"
              >
                {loading ? 'Booking…' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

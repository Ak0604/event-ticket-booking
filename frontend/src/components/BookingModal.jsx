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
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-gray-900 mb-1">{event.name}</h2>
        <p className="text-sm text-gray-500 mb-4">{event.venue} · {formatDateTime(event.dateTime)}</p>

        {error && <p className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded">{error}</p>}

        <label className="block text-sm font-medium text-gray-700 mb-1">Number of tickets</label>
        <input
          type="text"
          inputMode="numeric"
          min={1}
          max={event.seatsAvailable}
          value={tickets}
          onChange={handleTicketsChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {invalid && (
          <p className="text-xs text-amber-500 mb-1">Enter 1 to {event.seatsAvailable} tickets</p>
        )}
        <p className="text-xs text-gray-400 mb-4">{event.seatsAvailable} seats available · {formatPrice(event.ticketPrice)} each</p>

        <div className="flex items-center justify-between pt-2 border-t border-gray-100 gap-2">
          <span className="font-semibold text-gray-800 flex-1 min-w-0 truncate">Total: {formatPrice(ticketsNum * event.ticketPrice)}</span>
          <div className="flex gap-2 shrink-0">
            <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded">Cancel</button>
            <button
              onClick={handleBook}
              disabled={loading || invalid}
              className="bg-indigo-600 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Booking…' : 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

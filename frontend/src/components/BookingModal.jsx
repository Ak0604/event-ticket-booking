import { useState } from 'react'
import client from '../api/client'
import { formatPrice, formatDateTime } from '../utils/format'

const categoryStripe = {
  concert: 'bg-pink-500',
  conference: 'bg-sky-500',
  sports: 'bg-emerald-500',
  theatre: 'bg-violet-500',
}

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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div
        className="bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl shadow-black/60 w-full max-w-sm overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Category accent top bar */}
        <div className={`h-1 w-full ${categoryStripe[event.category] ?? 'bg-amber-500'}`} />

        {/* Event header */}
        <div className="px-6 pt-5 pb-4">
          <h2 className="font-display text-lg font-bold text-slate-100">{event.name}</h2>
          <p className="text-sm text-slate-400 mt-1">{event.venue} · {formatDateTime(event.dateTime)}</p>
        </div>

        {/* Ticket stub tear line */}
        <div className="relative mx-0 border-t border-dashed border-slate-700">
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-950" />
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-950" />
        </div>

        {/* Form */}
        <div className="px-6 pt-5 pb-6">
          {error && (
            <p className="text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 p-3 rounded-lg">{error}</p>
          )}

          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Number of tickets
          </label>
          <input
            type="text"
            inputMode="numeric"
            min={1}
            max={event.seatsAvailable}
            value={tickets}
            onChange={handleTicketsChange}
            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm mb-1 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/50 transition-colors"
          />
          {invalid && (
            <p className="text-xs text-amber-500 mb-1">Enter 1 to {event.seatsAvailable} tickets</p>
          )}
          <p className="text-xs text-slate-500 mb-5">
            {event.seatsAvailable} seats available · {formatPrice(event.ticketPrice)} each
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-slate-800 gap-2">
            <span className="font-bold text-amber-400 text-xl flex-1 min-w-0 truncate">
              {formatPrice(ticketsNum * event.ticketPrice)}
            </span>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={onClose}
                className="text-sm text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleBook}
                disabled={loading || invalid}
                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors"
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

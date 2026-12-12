import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { formatPrice, formatDateTime } from '../utils/format'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { fetchBookings() }, [])

  async function fetchBookings() {
    setLoading(true)
    try {
      const { data } = await client.get('/bookings/me')
      setBookings(data)
    } finally {
      setLoading(false)
    }
  }

  async function handleCancel(bookingId) {
    setError('')
    setCancelling(bookingId)
    try {
      await client.post(`/bookings/${bookingId}/cancel`)
      setBookings(bs => bs.map(b => b._id === bookingId ? { ...b, status: 'cancelled' } : b))
    } catch (err) {
      setError(err.response?.data?.message || 'Cancel failed')
    } finally {
      setCancelling(null)
    }
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-slate-500">
      <div className="w-8 h-8 border-2 border-slate-700 border-t-amber-500 rounded-full animate-spin" />
      <p className="text-sm">Loading your bookings…</p>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-amber-400 mb-7 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
          <path fillRule="evenodd" d="M14 8a.75.75 0 0 1-.75.75H4.56l3.22 3.22a.75.75 0 1 1-1.06 1.06l-4.5-4.5a.75.75 0 0 1 0-1.06l4.5-4.5a.75.75 0 0 1 1.06 1.06L4.56 7.25H13.25A.75.75 0 0 1 14 8Z" clipRule="evenodd" />
        </svg>
        Back to Home
      </Link>
      <h1 className="font-display text-3xl font-bold text-slate-100 mb-7">My Bookings</h1>
      {error && <p className="text-red-400 text-sm mb-5 bg-red-500/10 border border-red-500/20 p-3 rounded-lg">{error}</p>}

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-12 h-12 text-slate-700">
            <path fillRule="evenodd" d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z" clipRule="evenodd" />
          </svg>
          <p className="text-lg font-medium text-slate-400">No bookings yet</p>
          <p className="text-sm">Browse events and book your first ticket</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map(b => {
            const eventStarted = new Date(b.event?.dateTime) <= new Date()
            const canCancel = b.status === 'confirmed' && !eventStarted
            const confirmed = b.status === 'confirmed'
            return (
              <div key={b._id} className="relative bg-slate-900 rounded-xl border border-slate-800 overflow-hidden hover:border-slate-700 transition-colors">
                {/* Left status strip */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${confirmed ? 'bg-emerald-500' : 'bg-slate-700'}`} />

                <div className="pl-5 pr-5 py-5 flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-slate-100">{b.event?.name ?? 'Event'}</h3>
                    <p className="text-sm text-slate-400 mt-0.5">
                      {b.event?.venue} · {b.event ? formatDateTime(b.event.dateTime) : ''}
                    </p>
                    <p className="text-sm text-slate-300 mt-1.5">
                      {b.tickets} ticket{b.tickets !== 1 ? 's' : ''} ·{' '}
                      <span className="text-amber-400 font-semibold">{formatPrice(b.totalPrice)}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Booked {formatDateTime(b.bookedAt)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2.5 shrink-0">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${confirmed ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-inset ring-emerald-500/30' : 'bg-slate-800 text-slate-400 ring-1 ring-inset ring-slate-700'}`}>
                      {b.status}
                    </span>
                    {canCancel && (
                      <button
                        onClick={() => handleCancel(b._id)}
                        disabled={cancelling === b._id}
                        className="text-xs font-medium text-red-400 hover:text-red-300 border border-red-800 hover:border-red-700 bg-red-900/20 hover:bg-red-900/30 px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {cancelling === b._id ? 'Cancelling…' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

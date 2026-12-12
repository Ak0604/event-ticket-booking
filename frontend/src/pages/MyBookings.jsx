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
    <div className="flex flex-col items-center justify-center py-20 gap-3 text-soft">
      <div className="w-5 h-5 border-2 border-border border-t-accent rounded-full animate-spin" />
      <p className="text-sm">Loading your bookings…</p>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-soft hover:text-accent mb-6 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
          <path fillRule="evenodd" d="M14 8a.75.75 0 0 1-.75.75H4.56l3.22 3.22a.75.75 0 1 1-1.06 1.06l-4.5-4.5a.75.75 0 0 1 0-1.06l4.5-4.5a.75.75 0 0 1 1.06 1.06L4.56 7.25H13.25A.75.75 0 0 1 14 8Z" clipRule="evenodd" />
        </svg>
        Back to Home
      </Link>
      <h1 className="text-xl sm:text-2xl font-semibold text-ink mb-6">My Bookings</h1>

      {error && (
        <p className="text-err text-sm mb-5 bg-errbg border border-err/20 p-3 rounded-lg">{error}</p>
      )}

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-2 text-soft">
          <p className="font-medium text-ink">No bookings yet</p>
          <p className="text-sm">Browse events and book your first ticket</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map(b => {
            const eventStarted = new Date(b.event?.dateTime) <= new Date()
            const canCancel = b.status === 'confirmed' && !eventStarted
            const confirmed = b.status === 'confirmed'
            return (
              <div key={b._id} className="bg-surface border border-border rounded-xl p-5 flex flex-col sm:flex-row items-start justify-between gap-4 hover:border-faint transition-colors">
                <div className="min-w-0">
                  <h3 className="font-semibold text-ink">{b.event?.name ?? 'Event'}</h3>
                  <p className="text-sm text-soft mt-0.5">
                    {b.event?.venue} · {b.event ? formatDateTime(b.event.dateTime) : ''}
                  </p>
                  <p className="text-sm text-ink mt-1.5">
                    {b.tickets} ticket{b.tickets !== 1 ? 's' : ''} · {formatPrice(b.totalPrice)}
                  </p>
                  <p className="text-xs text-faint mt-0.5">Booked {formatDateTime(b.bookedAt)}</p>
                </div>
                <div className="flex flex-col items-end gap-2.5 shrink-0">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
                    confirmed
                      ? 'bg-okbg text-ok border border-ok/20'
                      : 'bg-errbg text-err border border-err/20'
                  }`}>
                    {b.status}
                  </span>
                  {canCancel && (
                    <button
                      onClick={() => handleCancel(b._id)}
                      disabled={cancelling === b._id}
                      className="text-xs font-medium text-err hover:text-errbg hover:bg-err border border-err/30 hover:border-err px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {cancelling === b._id ? 'Cancelling…' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

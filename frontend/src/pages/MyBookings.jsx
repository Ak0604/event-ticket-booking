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

  if (loading) return <div className="text-center text-gray-400 py-16">Loading…</div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 mb-6">← Back to Home</Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Bookings</h1>
      {error && <p className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded">{error}</p>}
      {bookings.length === 0 ? (
        <p className="text-gray-400 text-center py-16">No bookings yet.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => {
            const eventStarted = new Date(b.event?.dateTime) <= new Date()
            const canCancel = b.status === 'confirmed' && !eventStarted
            return (
              <div key={b._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{b.event?.name ?? 'Event'}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {b.event?.venue} · {b.event ? formatDateTime(b.event.dateTime) : ''}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {b.tickets} ticket{b.tickets !== 1 ? 's' : ''} · {formatPrice(b.totalPrice)}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">Booked {formatDateTime(b.bookedAt)}</p>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {b.status}
                  </span>
                  {canCancel && (
                    <button
                      onClick={() => handleCancel(b._id)}
                      disabled={cancelling === b._id}
                      className="text-xs text-red-600 hover:text-red-700 border border-red-200 hover:border-red-400 px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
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

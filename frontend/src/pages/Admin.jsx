import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { formatPrice, formatDateTime } from '../utils/format'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

export function toFormDate(isoDate) {
  if (!isoDate) return ''
  const d = new Date(isoDate)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`
}

const emptyForm = { eventCode: '', name: '', venue: '', category: 'concert', dateTime: '', ticketPrice: '', seatsAvailable: '' }

function EventForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(key, val) { setForm(f => ({ ...f, [key]: val })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onSave(form)
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4">
      {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[['eventCode', 'Event code'], ['name', 'Name'], ['venue', 'Venue']].map(([key, label]) => (
          <div key={key}>
            <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
            <input required value={form[key]} onChange={e => set(key, e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>
        ))}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
          <select required value={form.category} onChange={e => set('category', e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
            {CATEGORIES.map(c => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Date &amp; time</label>
          <input type="datetime-local" required value={form.dateTime} onChange={e => set('dateTime', e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Ticket price (₹)</label>
          <input type="number" min="0" step="0.01" required value={form.ticketPrice} onChange={e => set('ticketPrice', e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Seats available</label>
          <input type="number" min="0" required value={form.seatsAvailable} onChange={e => set('seatsAvailable', e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <button type="submit" disabled={loading}
          className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors">
          {loading ? 'Saving…' : initial ? 'Update event' : 'Create event'}
        </button>
        {onCancel && <button type="button" onClick={onCancel} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2 rounded-lg">Cancel</button>}
      </div>
    </form>
  )
}

function AddSeatsModal({ event, onClose }) {
  const [seats, setSeats] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleAdd() {
    setError('')
    setLoading(true)
    try {
      await client.post(`/events/${event._id}/add-seats`, { seats: Number(seats) })
      setSuccess(`Added ${seats} seats to ${event.name}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
        <h2 className="font-bold text-gray-900 mb-1">Add seats</h2>
        <p className="text-sm text-gray-500 mb-4">{event.name}</p>
        {error && <p className="text-red-600 text-sm mb-3 bg-red-50 p-2 rounded">{error}</p>}
        {success && <p className="text-green-600 text-sm mb-3 bg-green-50 p-2 rounded">{success}</p>}
        <input type="number" min="1" value={seats} onChange={e => setSeats(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="text-sm text-gray-500 px-3 py-1.5 rounded">Close</button>
          <button onClick={handleAdd} disabled={loading}
            className="bg-indigo-600 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
            {loading ? 'Adding…' : 'Add seats'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Admin() {
  const [events, setEvents] = useState([])
  const [editing, setEditing] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [addSeatsEvent, setAddSeatsEvent] = useState(null)
  const [msg, setMsg] = useState('')

  useEffect(() => { fetchEvents() }, [])

  async function fetchEvents() {
    try {
      const { data } = await client.get('/events')
      setEvents(data)
    } catch {
      setMsg('Failed to load events.')
    }
  }

  async function handleCreate(form) {
    setMsg('')
    await client.post('/events', { ...form, dateTime: new Date(form.dateTime).toISOString() })
    setShowCreate(false)
    setMsg('Event created.')
    fetchEvents()
  }

  async function handleUpdate(form) {
    setMsg('')
    const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = form
    await client.put(`/events/${editing._id}`, {
      eventCode, name, venue, category,
      dateTime: new Date(dateTime).toISOString(),
      ticketPrice, seatsAvailable,
    })
    setEditing(null)
    setMsg('Event updated.')
    fetchEvents()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this event?')) return
    setMsg('')
    try {
      await client.delete(`/events/${id}`)
      setMsg('Event deleted.')
      fetchEvents()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Delete failed.')
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 mb-6">← Back to Home</Link>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin — Events</h1>
        <button onClick={() => { setShowCreate(s => !s); setEditing(null) }}
          className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
          {showCreate ? 'Cancel' : '+ New event'}
        </button>
      </div>

      {msg && <p className="text-green-600 text-sm bg-green-50 p-3 rounded mb-4">{msg}</p>}

      {showCreate && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">New event</h2>
          <EventForm onSave={handleCreate} onCancel={() => setShowCreate(false)} />
        </div>
      )}

      <div className="space-y-4">
        {events.map(ev => (
          <div key={ev._id}>
            {editing?._id === ev._id ? (
              <EventForm
                initial={{ ...ev, dateTime: toFormDate(ev.dateTime) }}
                onSave={handleUpdate}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center justify-between gap-4">
                <div>
                  <span className="font-medium text-gray-900">{ev.name}</span>
                  <span className="text-xs text-gray-400 ml-2">{ev.eventCode}</span>
                  <p className="text-sm text-gray-500 mt-0.5">{ev.venue} · {formatDateTime(ev.dateTime)} · {formatPrice(ev.ticketPrice)} · {ev.seatsAvailable} seats</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => setAddSeatsEvent(ev)}
                    className="text-xs border border-gray-200 hover:border-indigo-300 text-gray-600 hover:text-indigo-600 px-3 py-1 rounded-lg transition-colors">
                    + Seats
                  </button>
                  <button onClick={() => { setEditing(ev); setShowCreate(false) }}
                    className="text-xs border border-gray-200 hover:border-indigo-300 text-gray-600 hover:text-indigo-600 px-3 py-1 rounded-lg transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(ev._id)}
                    className="text-xs border border-red-100 hover:border-red-300 text-red-500 hover:text-red-700 px-3 py-1 rounded-lg transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {events.length === 0 && <p className="text-gray-400 text-center py-10">No events yet.</p>}
      </div>

      {addSeatsEvent && <AddSeatsModal event={addSeatsEvent} onClose={() => { setAddSeatsEvent(null); fetchEvents() }} />}
    </div>
  )
}

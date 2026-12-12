import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { formatPrice, formatDateTime } from '../utils/format'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

const inputCls = 'w-full bg-surface border border-border text-ink rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent placeholder:text-faint transition-colors'
const labelCls = 'block text-sm font-medium text-ink mb-1.5'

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
    <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-xl p-6 space-y-4">
      {error && <p className="text-err text-sm bg-errbg border border-err/20 p-3 rounded-lg">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[['eventCode', 'Event code'], ['name', 'Name'], ['venue', 'Venue']].map(([key, label]) => (
          <div key={key}>
            <label className={labelCls}>{label}</label>
            <input required value={form[key]} onChange={e => set(key, e.target.value)} className={inputCls} />
          </div>
        ))}
        <div>
          <label className={labelCls}>Category</label>
          <select required value={form.category} onChange={e => set('category', e.target.value)} className={inputCls}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Date &amp; time</label>
          <input type="datetime-local" required value={form.dateTime} onChange={e => set('dateTime', e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Ticket price (₹)</label>
          <input type="number" min="0" step="0.01" required value={form.ticketPrice} onChange={e => set('ticketPrice', e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Seats available</label>
          <input type="number" min="0" required value={form.seatsAvailable} onChange={e => set('seatsAvailable', e.target.value)} className={inputCls} />
        </div>
      </div>
      <div className="flex gap-3 pt-1">
        <button type="submit" disabled={loading}
          className="bg-accent hover:bg-accenthover disabled:opacity-50 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors">
          {loading ? 'Saving…' : initial ? 'Update event' : 'Create event'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}
            className="text-sm text-soft hover:text-ink border border-border hover:border-faint px-4 py-2 rounded-lg transition-colors">
            Cancel
          </button>
        )}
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
    <div className="fixed inset-0 bg-ink/30 flex items-center justify-center z-50 px-4 py-4" onClick={onClose}>
      <div className="bg-surface border border-border rounded-xl shadow-lg p-6 w-full max-w-sm max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <h2 className="font-semibold text-ink mb-1">Add seats</h2>
        <p className="text-sm text-soft mb-5">{event.name}</p>
        {error && <p className="text-err text-sm mb-3 bg-errbg border border-err/20 p-2 rounded-lg">{error}</p>}
        {success && <p className="text-ok text-sm mb-3 bg-okbg border border-ok/20 p-2 rounded-lg">{success}</p>}
        <label className={labelCls}>Number of seats</label>
        <input type="number" min="1" value={seats} onChange={e => setSeats(e.target.value)} className={`${inputCls} mb-5`} />
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="text-sm text-soft hover:text-ink border border-border hover:border-faint px-3 py-1.5 rounded-lg transition-colors">Close</button>
          <button onClick={handleAdd} disabled={loading}
            className="bg-accent hover:bg-accenthover disabled:opacity-50 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors">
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

  const isErr = msg.toLowerCase().includes('fail')

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-soft hover:text-accent mb-6 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
          <path fillRule="evenodd" d="M14 8a.75.75 0 0 1-.75.75H4.56l3.22 3.22a.75.75 0 1 1-1.06 1.06l-4.5-4.5a.75.75 0 0 1 0-1.06l4.5-4.5a.75.75 0 0 1 1.06 1.06L4.56 7.25H13.25A.75.75 0 0 1 14 8Z" clipRule="evenodd" />
        </svg>
        Back to Home
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl sm:text-2xl font-semibold text-ink">Admin — Events</h1>
        <button
          onClick={() => { setShowCreate(s => !s); setEditing(null) }}
          className="bg-accent hover:bg-accenthover text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          {showCreate ? 'Cancel' : '+ New event'}
        </button>
      </div>

      {msg && (
        <p className={`text-sm p-3 rounded-lg mb-5 border ${isErr ? 'text-err bg-errbg border-err/20' : 'text-ok bg-okbg border-ok/20'}`}>
          {msg}
        </p>
      )}

      {showCreate && (
        <div className="mb-5">
          <EventForm onSave={handleCreate} onCancel={() => setShowCreate(false)} />
        </div>
      )}

      <div className="space-y-2">
        {events.map(ev => (
          <div key={ev._id}>
            {editing?._id === ev._id ? (
              <EventForm
                initial={{ ...ev, dateTime: toFormDate(ev.dateTime) }}
                onSave={handleUpdate}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div className="bg-surface border border-border rounded-xl px-5 py-4 flex items-center justify-between gap-4 hover:border-faint transition-colors">
                <div className="min-w-0">
                  <span className="font-medium text-ink">{ev.name}</span>
                  <span className="text-xs text-faint ml-2">{ev.eventCode}</span>
                  <p className="text-sm text-soft mt-0.5 truncate">
                    {ev.venue} · {formatDateTime(ev.dateTime)} · {formatPrice(ev.ticketPrice)} · {ev.seatsAvailable} seats
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => setAddSeatsEvent(ev)}
                    className="text-xs text-soft hover:text-accent border border-border hover:border-accent/40 px-3 py-1.5 rounded-lg transition-colors">
                    + Seats
                  </button>
                  <button onClick={() => { setEditing(ev); setShowCreate(false) }}
                    className="text-xs text-soft hover:text-accent border border-border hover:border-accent/40 px-3 py-1.5 rounded-lg transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(ev._id)}
                    className="text-xs text-err border border-err/20 hover:border-err/40 hover:bg-errbg px-3 py-1.5 rounded-lg transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {events.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-soft">
            <p className="font-medium text-ink">No events yet</p>
            <p className="text-sm">Create the first event above</p>
          </div>
        )}
      </div>

      {addSeatsEvent && (
        <AddSeatsModal event={addSeatsEvent} onClose={() => { setAddSeatsEvent(null); fetchEvents() }} />
      )}
    </div>
  )
}

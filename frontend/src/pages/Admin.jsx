import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { formatPrice, formatDateTime } from '../utils/format'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

const inputCls = 'w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/50 placeholder:text-slate-600 transition-colors'
const labelCls = 'block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2'

const categoryStripe = {
  concert: 'bg-pink-500',
  conference: 'bg-sky-500',
  sports: 'bg-emerald-500',
  theatre: 'bg-violet-500',
}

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
    <form onSubmit={handleSubmit} className="bg-slate-900 rounded-xl border border-slate-800 p-6 space-y-5">
      {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-lg">{error}</p>}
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
          className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-sm font-semibold px-5 py-2 rounded-lg transition-colors">
          {loading ? 'Saving…' : initial ? 'Update event' : 'Create event'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}
            className="text-sm text-slate-400 hover:text-slate-200 px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors">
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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl shadow-black/60 p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
        <h2 className="font-display font-bold text-slate-100 mb-1">Add seats</h2>
        <p className="text-sm text-slate-400 mb-5">{event.name}</p>
        {error && <p className="text-red-400 text-sm mb-3 bg-red-500/10 border border-red-500/20 p-2 rounded-lg">{error}</p>}
        {success && <p className="text-emerald-400 text-sm mb-3 bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg">{success}</p>}
        <label className={labelCls}>Number of seats</label>
        <input type="number" min="1" value={seats} onChange={e => setSeats(e.target.value)} className={`${inputCls} mb-5`} />
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="text-sm text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors">Close</button>
          <button onClick={handleAdd} disabled={loading}
            className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors">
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
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-amber-400 mb-7 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
          <path fillRule="evenodd" d="M14 8a.75.75 0 0 1-.75.75H4.56l3.22 3.22a.75.75 0 1 1-1.06 1.06l-4.5-4.5a.75.75 0 0 1 0-1.06l4.5-4.5a.75.75 0 0 1 1.06 1.06L4.56 7.25H13.25A.75.75 0 0 1 14 8Z" clipRule="evenodd" />
        </svg>
        Back to Home
      </Link>

      <div className="flex items-center justify-between mb-7">
        <h1 className="font-display text-3xl font-bold text-slate-100">Admin — Events</h1>
        <button
          onClick={() => { setShowCreate(s => !s); setEditing(null) }}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          {showCreate ? 'Cancel' : '+ New event'}
        </button>
      </div>

      {msg && (
        <p className={`text-sm p-3 rounded-lg mb-5 border ${msg.includes('failed') || msg.includes('Failed') ? 'text-red-400 bg-red-500/10 border-red-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'}`}>
          {msg}
        </p>
      )}

      {showCreate && (
        <div className="mb-6">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">New event</p>
          <EventForm onSave={handleCreate} onCancel={() => setShowCreate(false)} />
        </div>
      )}

      <div className="space-y-3">
        {events.map(ev => (
          <div key={ev._id}>
            {editing?._id === ev._id ? (
              <EventForm
                initial={{ ...ev, dateTime: toFormDate(ev.dateTime) }}
                onSave={handleUpdate}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div className="relative bg-slate-900 rounded-xl border border-slate-800 overflow-hidden hover:border-slate-700 transition-colors">
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${categoryStripe[ev.category] ?? 'bg-slate-700'}`} />
                <div className="pl-5 pr-4 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-100">{ev.name}</span>
                    <span className="text-xs text-slate-500 ml-2">{ev.eventCode}</span>
                    <p className="text-sm text-slate-400 mt-0.5">
                      {ev.venue} · {formatDateTime(ev.dateTime)} · <span className="text-amber-400">{formatPrice(ev.ticketPrice)}</span> · {ev.seatsAvailable} seats
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => setAddSeatsEvent(ev)}
                      className="text-xs border border-slate-700 hover:border-amber-500/50 text-slate-400 hover:text-amber-400 px-3 py-1 rounded-lg transition-colors">
                      + Seats
                    </button>
                    <button onClick={() => { setEditing(ev); setShowCreate(false) }}
                      className="text-xs border border-slate-700 hover:border-amber-500/50 text-slate-400 hover:text-amber-400 px-3 py-1 rounded-lg transition-colors">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(ev._id)}
                      className="text-xs border border-red-900 hover:border-red-700 text-red-500 hover:text-red-400 px-3 py-1 rounded-lg transition-colors">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        {events.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-500">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-slate-700">
              <path fillRule="evenodd" d="M5.625 1.5H9a3.75 3.75 0 0 1 3.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 0 1 3.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 0 1-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875Zm5.845 17.03a.75.75 0 0 0 1.06 0l3-3a.75.75 0 1 0-1.06-1.06l-1.72 1.72V12a.75.75 0 0 0-1.5 0v4.19l-1.72-1.72a.75.75 0 0 0-1.06 1.06l3 3Z" clipRule="evenodd" />
            </svg>
            <p className="text-slate-400 font-medium">No events yet</p>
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

import { useEffect, useState } from 'react'
import client from '../api/client'
import { formatPrice, formatDateTime } from '../utils/format'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

const inputCls = 'bg-surface border border-border text-ink placeholder:text-faint rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-colors'

function EventCard({ event, onBook }) {
  const started = new Date(event.dateTime) <= new Date()
  const soldOut = event.seatsAvailable === 0
  const disabled = soldOut || started
  const lowSeats = !disabled && event.seatsAvailable <= 10

  return (
    <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3 hover:border-faint transition-colors">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-ink leading-snug">{event.name}</h3>
        <span className="text-xs text-soft bg-canvas border border-border px-2 py-0.5 rounded-full shrink-0 capitalize">
          {event.category}
        </span>
      </div>

      <div className="text-sm text-soft space-y-1">
        <p>{event.venue}</p>
        <p>{formatDateTime(event.dateTime)}</p>
      </div>

      <div className="flex items-center justify-between mt-auto pt-3 border-t border-border gap-2">
        <div>
          <span className="text-base font-semibold text-ink">{formatPrice(event.ticketPrice)}</span>
          {lowSeats ? (
            <span className="ml-2 text-xs font-medium text-err">Only {event.seatsAvailable} left!</span>
          ) : (
            <span className="ml-2 text-xs text-faint">
              {soldOut ? '' : `${event.seatsAvailable} seats`}
            </span>
          )}
        </div>
        <button
          onClick={() => onBook(event)}
          disabled={disabled}
          className={`text-sm font-medium px-4 py-1.5 rounded-lg transition-colors shrink-0 ${
            disabled
              ? 'bg-canvas text-faint cursor-not-allowed border border-border'
              : 'bg-accent hover:bg-accenthover text-white'
          }`}
        >
          {soldOut ? 'Sold out' : started ? 'Started' : 'Book'}
        </button>
      </div>
    </div>
  )
}

export default function Events({ onBook }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ name: '', venue: '', category: '', startDate: '', endDate: '', minPrice: '', maxPrice: '' })

  useEffect(() => { fetchEvents() }, [])

  async function fetchEvents() {
    setLoading(true)
    try {
      const { data } = await client.get('/events')
      setEvents(data)
    } finally {
      setLoading(false)
    }
  }

  async function handleSearch(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))
      const hasFilters = Object.keys(params).length > 0
      const { data } = hasFilters
        ? await client.get('/events/search', { params })
        : await client.get('/events')
      setEvents(data)
    } finally {
      setLoading(false)
    }
  }

  function setFilter(key, val) { setFilters(f => ({ ...f, [key]: val })) }

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl sm:text-2xl font-semibold text-ink mb-6">Upcoming Events</h1>

      <form onSubmit={handleSearch} className="bg-surface border border-border rounded-xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input placeholder="Name" value={filters.name} onChange={e => setFilter('name', e.target.value)}
          className={inputCls} />
        <input placeholder="Venue" value={filters.venue} onChange={e => setFilter('venue', e.target.value)}
          className={inputCls} />
        <select value={filters.category} onChange={e => setFilter('category', e.target.value)}
          className={inputCls}>
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
        </select>
        <div className="flex gap-2">
          <input type="number" placeholder="Min ₹" value={filters.minPrice} onChange={e => setFilter('minPrice', e.target.value)}
            className={`${inputCls} w-full`} />
          <input type="number" placeholder="Max ₹" value={filters.maxPrice} onChange={e => setFilter('maxPrice', e.target.value)}
            className={`${inputCls} w-full`} />
        </div>
        <input type="date" value={filters.startDate} onChange={e => setFilter('startDate', e.target.value)}
          className={inputCls} />
        <input type="date" value={filters.endDate} onChange={e => setFilter('endDate', e.target.value)}
          className={inputCls} />
        <button type="submit"
          className="sm:col-span-2 lg:col-span-2 bg-accent hover:bg-accenthover text-white font-medium rounded-lg py-2 text-sm transition-colors">
          Search
        </button>
      </form>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-soft">
          <div className="w-6 h-6 border-2 border-border border-t-accent rounded-full animate-spin" />
          <p className="text-sm">Loading events…</p>
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-2 text-soft">
          <p className="font-medium text-ink">No upcoming events found</p>
          <p className="text-sm">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
          {events.map(event => <EventCard key={event._id} event={event} onBook={onBook} />)}
        </div>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import client from '../api/client'
import { formatPrice, formatDateTime } from '../utils/format'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

const categoryStripe = {
  concert: 'bg-pink-500',
  conference: 'bg-sky-500',
  sports: 'bg-emerald-500',
  theatre: 'bg-violet-500',
}

const categoryBadge = {
  concert: 'bg-pink-500/15 text-pink-300 ring-1 ring-inset ring-pink-500/30',
  conference: 'bg-sky-500/15 text-sky-300 ring-1 ring-inset ring-sky-500/30',
  sports: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-500/30',
  theatre: 'bg-violet-500/15 text-violet-300 ring-1 ring-inset ring-violet-500/30',
}

function EventCard({ event, onBook }) {
  const started = new Date(event.dateTime) <= new Date()
  const soldOut = event.seatsAvailable === 0
  const disabled = soldOut || started
  const lowSeats = !disabled && event.seatsAvailable <= 10

  return (
    <div className={`group relative bg-slate-900 rounded-xl border border-slate-800 overflow-hidden flex flex-col transition-all duration-200 hover:border-slate-700 hover:shadow-2xl hover:shadow-black/30 ${disabled ? 'opacity-60' : ''}`}>
      {/* Category accent top bar */}
      <div className={`h-1 w-full shrink-0 ${categoryStripe[event.category] ?? 'bg-amber-500'}`} />

      <div className="p-5 flex flex-col gap-3 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-bold text-slate-100 leading-snug">{event.name}</h3>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 capitalize ${categoryBadge[event.category] ?? 'bg-slate-700/50 text-slate-400'}`}>
            {event.category}
          </span>
        </div>

        {/* Details */}
        <div className="text-sm text-slate-400 space-y-1.5">
          <p className="flex items-center gap-1.5">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 text-slate-600 shrink-0">
              <path fillRule="evenodd" d="M9.69 1.804a.75.75 0 0 0-1.38 0l-1.5 4.126H2.25a.75.75 0 0 0-.44 1.354l3.396 2.465-1.3 3.569a.75.75 0 0 0 1.154.835L8 11.68l2.94 2.473a.75.75 0 0 0 1.154-.835l-1.3-3.569 3.396-2.465a.75.75 0 0 0-.44-1.354H10.69l-1-2.126Z" clipRule="evenodd" />
            </svg>
            {event.venue}
          </p>
          <p className="flex items-center gap-1.5">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 text-slate-600 shrink-0">
              <path d="M5.75 7.5a.75.75 0 0 0 0 1.5h4.5a.75.75 0 0 0 0-1.5h-4.5Z" />
              <path fillRule="evenodd" d="M4.5 1a.75.75 0 0 1 .75.75V3h5V1.75a.75.75 0 0 1 1.5 0V3A2.5 2.5 0 0 1 14 5.5v7A2.5 2.5 0 0 1 11.5 15h-7A2.5 2.5 0 0 1 2 12.5v-7A2.5 2.5 0 0 1 4.5 3V1.75A.75.75 0 0 1 4.5 1Z" clipRule="evenodd" />
            </svg>
            {formatDateTime(event.dateTime)}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-800 gap-2">
          <div className="min-w-0">
            <span className="text-lg font-bold text-amber-400">{formatPrice(event.ticketPrice)}</span>
            {lowSeats ? (
              <span className="ml-2 text-xs font-semibold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full ring-1 ring-inset ring-amber-500/30">
                Only {event.seatsAvailable} left!
              </span>
            ) : (
              <span className="ml-2 text-xs text-slate-600">
                {soldOut ? 'Sold out' : `${event.seatsAvailable} seats`}
              </span>
            )}
          </div>
          <button
            onClick={() => onBook(event)}
            disabled={disabled}
            className={`text-sm font-semibold px-4 py-1.5 rounded-lg transition-all shrink-0 ${
              disabled
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed ring-1 ring-inset ring-slate-700'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 hover:shadow-amber-400/30'
            }`}
          >
            {soldOut ? 'Sold out' : started ? 'Started' : 'Book'}
          </button>
        </div>
      </div>
    </div>
  )
}

const inputCls = 'bg-slate-800/70 border border-slate-700/60 text-slate-100 placeholder:text-slate-500 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/50 transition-colors'

export default function Events({ onBook }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ name: '', venue: '', category: '', startDate: '', endDate: '', minPrice: '', maxPrice: '' })

  useEffect(() => {
    fetchEvents()
  }, [])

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

  function setFilter(key, val) {
    setFilters(f => ({ ...f, [key]: val }))
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-slate-100 mb-7">Upcoming Events</h1>

      {/* Filter bar */}
      <form onSubmit={handleSearch} className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 mb-8 grid grid-cols-2 md:grid-cols-4 gap-3">
        <input placeholder="Name" value={filters.name} onChange={e => setFilter('name', e.target.value)}
          className={`${inputCls} col-span-2 md:col-span-1`} />
        <input placeholder="Venue" value={filters.venue} onChange={e => setFilter('venue', e.target.value)}
          className={inputCls} />
        <select value={filters.category} onChange={e => setFilter('category', e.target.value)}
          className={inputCls}>
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
        </select>
        <div className="flex gap-2 col-span-2 md:col-span-1">
          <input type="number" placeholder="Min ₹" value={filters.minPrice} onChange={e => setFilter('minPrice', e.target.value)}
            className={`${inputCls} w-full`} />
          <input type="number" placeholder="Max ₹" value={filters.maxPrice} onChange={e => setFilter('maxPrice', e.target.value)}
            className={`${inputCls} w-full`} />
        </div>
        <input type="date" value={filters.startDate} onChange={e => setFilter('startDate', e.target.value)}
          className={inputCls} />
        <input type="date" value={filters.endDate} onChange={e => setFilter('endDate', e.target.value)}
          className={inputCls} />
        <button type="submit" className="col-span-2 md:col-span-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-lg py-2 text-sm transition-colors">
          Search
        </button>
      </form>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-slate-500">
          <div className="w-8 h-8 border-2 border-slate-700 border-t-amber-500 rounded-full animate-spin" />
          <p className="text-sm">Loading events…</p>
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-12 h-12 text-slate-700">
            <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z" />
          </svg>
          <p className="text-lg font-medium text-slate-400">No upcoming events found</p>
          <p className="text-sm">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map(event => <EventCard key={event._id} event={event} onBook={onBook} />)}
        </div>
      )}
    </div>
  )
}

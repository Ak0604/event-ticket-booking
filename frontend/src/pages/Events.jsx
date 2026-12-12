import { useEffect, useState } from 'react'
import client from '../api/client'
import { formatPrice, formatDateTime } from '../utils/format'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

const categoryColors = {
  concert: 'bg-pink-100 text-pink-700',
  conference: 'bg-blue-100 text-blue-700',
  sports: 'bg-green-100 text-green-700',
  theatre: 'bg-purple-100 text-purple-700',
}

function EventCard({ event, onBook }) {
  const started = new Date(event.dateTime) <= new Date()
  const soldOut = event.seatsAvailable === 0

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900 text-base leading-tight">{event.name}</h3>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${categoryColors[event.category] ?? 'bg-gray-100 text-gray-600'}`}>
          {event.category}
        </span>
      </div>
      <div className="text-sm text-gray-500 space-y-1">
        <p>{event.venue}</p>
        <p>{formatDateTime(event.dateTime)}</p>
      </div>
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
        <div>
          <span className="text-lg font-bold text-gray-900">{formatPrice(event.ticketPrice)}</span>
          <span className="text-xs text-gray-400 ml-2">{event.seatsAvailable} seats left</span>
        </div>
        <button
          onClick={() => onBook(event)}
          disabled={soldOut || started}
          className="bg-indigo-600 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Upcoming Events</h1>
      {/* Search / filter bar */}
      <form onSubmit={handleSearch} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-8 grid grid-cols-2 md:grid-cols-4 gap-3">
        <input placeholder="Name" value={filters.name} onChange={e => setFilter('name', e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 col-span-2 md:col-span-1" />
        <input placeholder="Venue" value={filters.venue} onChange={e => setFilter('venue', e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        <select value={filters.category} onChange={e => setFilter('category', e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
        </select>
        <div className="flex gap-2 col-span-2 md:col-span-1">
          <input type="number" placeholder="Min ₹" value={filters.minPrice} onChange={e => setFilter('minPrice', e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 w-full" />
          <input type="number" placeholder="Max ₹" value={filters.maxPrice} onChange={e => setFilter('maxPrice', e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 w-full" />
        </div>
        <input type="date" value={filters.startDate} onChange={e => setFilter('startDate', e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        <input type="date" value={filters.endDate} onChange={e => setFilter('endDate', e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        <button type="submit" className="col-span-2 md:col-span-2 bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700 transition-colors">
          Search
        </button>
      </form>

      {loading ? (
        <div className="text-center text-gray-400 py-16">Loading events…</div>
      ) : events.length === 0 ? (
        <div className="text-center text-gray-400 py-16">No upcoming events found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map(event => <EventCard key={event._id} event={event} onBook={onBook} />)}
        </div>
      )}
    </div>
  )
}

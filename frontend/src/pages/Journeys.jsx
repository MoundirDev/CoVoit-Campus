import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import Icon from '../components/Icon'
import { clearAccessToken, getAccessToken, logout } from '../services/authService'
import { getTrips, searchTrips } from '../services/tripService'

const sortOptions = [
  ['earliest_departure', 'Earliest departure'],
  ['lowest_price', 'Lowest price'],
  ['most_available_seats', 'Most available seats'],
]

function compareTrips(first, second, sortBy) {
  if (sortBy === 'lowest_price') return Number(first.price) - Number(second.price)
  if (sortBy === 'most_available_seats') {
    return Number(second.available_seats) - Number(first.available_seats)
  }
  return new Date(first.departure_time) - new Date(second.departure_time)
}

function formatDeparture(value) {
  const date = new Date(value)
  if (!value || Number.isNaN(date.getTime())) return value || 'Time not set'
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function filterAfterDeparture(trips, departureTime) {
  if (!departureTime) return trips
  const earliestTime = new Date(departureTime).getTime()
  if (!Number.isFinite(earliestTime)) return trips
  return trips.filter((trip) => {
    const tripTime = new Date(trip.departure_time).getTime()
    return Number.isFinite(tripTime) && tripTime >= earliestTime
  })
}

function formatPrice(value) {
  const price = Number(value)
  if (!Number.isFinite(price)) return `${value} DZD`
  return `${new Intl.NumberFormat('fr-DZ', { maximumFractionDigits: 0 }).format(price)} DZD`
}

export default function Journeys() {
  const navigate = useNavigate()
  const requestId = useRef(0)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)
  const [trips, setTrips] = useState([])
  const [sortBy, setSortBy] = useState('earliest_departure')
  const [resultSource, setResultSource] = useState('list')
  const [activeSearch, setActiveSearch] = useState(null)
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [departure, setDeparture] = useState('')
  const [destination, setDestination] = useState('')
  const [departureTime, setDepartureTime] = useState('')
  const token = getAccessToken()

  useEffect(() => {
    if (!token) return undefined

    let active = true
    const currentRequest = ++requestId.current
    getTrips('earliest_departure')
      .then((data) => {
        if (!active || currentRequest !== requestId.current) return
        if (!Array.isArray(data)) {
          throw new Error('The server returned trips in an unexpected format.')
        }
        setTrips(data)
        setResultSource('list')
      })
      .catch((error) => {
        if (active && currentRequest === requestId.current) setStatus(error.message)
      })
      .finally(() => {
        if (active && currentRequest === requestId.current) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  const visibleTrips = useMemo(() => {
    if (resultSource === 'list') return trips
    return [...trips].sort((first, second) => compareTrips(first, second, sortBy))
  }, [resultSource, sortBy, trips])

  if (!token) return <Navigate to="/login" replace />

  async function loadTripList(nextSort = sortBy) {
    const currentRequest = ++requestId.current
    setLoading(true)
    setStatus('')
    try {
      const data = await getTrips(nextSort)
      if (currentRequest !== requestId.current) return
      if (!Array.isArray(data)) {
        throw new Error('The server returned trips in an unexpected format.')
      }
      setTrips(data)
      setResultSource('list')
      setActiveSearch(null)
    } catch (error) {
      if (currentRequest === requestId.current) setStatus(error.message)
    } finally {
      if (currentRequest === requestId.current) setLoading(false)
    }
  }

  async function handleSearch(event) {
    event.preventDefault()
    const search = { departure: departure.trim(), destination: destination.trim() }
    if (!search.departure || !search.destination) {
      setStatus('Enter both a departure and a destination to search.')
      return
    }

    const currentRequest = ++requestId.current
    setLoading(true)
    setStatus('')
    try {
      const data = await searchTrips(search)
      if (currentRequest !== requestId.current) return
      if (!Array.isArray(data)) {
        throw new Error('The server returned search results in an unexpected format.')
      }
      setTrips(filterAfterDeparture(data, departureTime))
      setResultSource('search')
      setActiveSearch({ ...search, departureTime })
    } catch (error) {
      if (currentRequest === requestId.current) setStatus(error.message)
    } finally {
      if (currentRequest === requestId.current) setLoading(false)
    }
  }

  function handleResetSearch() {
    setDeparture('')
    setDestination('')
    setDepartureTime('')
    setActiveSearch(null)
    setStatus('')
    void loadTripList(sortBy)
  }

  async function handleLogout() {
    setStatus('')
    setLoggingOut(true)
    try {
      await logout()
    } catch {
      // Sign out on this device even if the server cannot be reached.
    } finally {
      clearAccessToken()
      navigate('/login', { replace: true })
    }
  }

  return (
    <main className="min-h-screen bg-page pb-20 md:pb-0">
      <header className="sticky top-0 z-30 h-16 border-b border-line bg-white">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-6 md:px-8">
          <Link to="/journeys" className="flex shrink-0 items-center gap-2 text-primary">
            <span className="grid size-9 place-items-center rounded-md bg-primary text-white">
              <Icon name="commute" size={22} />
            </span>
            <span className="text-lg font-bold text-ink">CoVoitCampus</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            <Link
              to="/journeys"
              aria-current="page"
              className="inline-flex items-center gap-2 rounded-md bg-[#cde5ff] px-4 py-2 text-sm font-medium text-[#001d32]"
            >
              <Icon name="search" size={18} />
              Home / Search
            </Link>
            <span
              aria-disabled="true"
              title="Coming soon"
              className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm text-muted opacity-70"
            >
              <Icon name="addCircle" size={18} />
              Publish a Journey
            </span>
            <span
              aria-disabled="true"
              title="Coming soon"
              className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm text-muted opacity-70"
            >
              <Icon name="dashboard" size={18} />
              Dashboard
            </span>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <div
              aria-label="Account"
              className="grid size-9 place-items-center rounded-full border border-line text-muted"
            >
              <Icon name="person" size={18} />
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Log out"
              title="Log out"
              className="grid size-9 place-items-center rounded-full border border-line text-muted transition hover:bg-page hover:text-ink disabled:opacity-60"
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8 md:gap-9 md:px-8 md:py-10">
        <div className="flex max-w-3xl flex-col gap-2">
          <h1 className="text-[28px] leading-9 font-bold tracking-tight text-ink md:text-4xl md:leading-[44px]">
            Share the journey.
            <br />
            Connect the campus.
          </h1>
          <p className="text-base text-muted">
            Find affordable student carpools between cities and university campuses across Algeria.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="rounded-xl border border-line bg-white p-5 shadow-sm md:p-6"
        >
          <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
            <label className="flex flex-col gap-2 text-xs font-medium md:col-span-3">
              Departure location
              <span className="relative flex items-center">
                <span className="pointer-events-none absolute left-3 text-primary">
                  <Icon name="origin" />
                </span>
                <input
                  name="departure"
                  value={departure}
                  onChange={(event) => setDeparture(event.target.value)}
                  placeholder="Enter a city or university"
                  autoComplete="address-level2"
                  required
                  className="h-11 w-full rounded-md border border-line bg-white pr-3 pl-10 text-sm outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-[#cde5ff]"
                />
              </span>
            </label>

            <label className="flex flex-col gap-2 text-xs font-medium md:col-span-3">
              Destination
              <span className="relative flex items-center">
                <span className="pointer-events-none absolute left-3 text-primary">
                  <Icon name="origin" />
                </span>
                <input
                  name="destination"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  placeholder="Enter a city or university"
                  autoComplete="address-level2"
                  required
                  className="h-11 w-full rounded-md border border-line bg-white pr-3 pl-10 text-sm outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-[#cde5ff]"
                />
              </span>
            </label>

            <label className="flex flex-col gap-2 text-xs font-medium md:col-span-3">
              Departure time
              <input
                type="datetime-local"
                value={departureTime}
                onChange={(event) => setDepartureTime(event.target.value)}
                className="h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-[#cde5ff]"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white transition hover:bg-[#075985] disabled:opacity-60 md:col-span-3"
            >
              <Icon name="search" size={18} />
              Search Journeys
            </button>
          </div>
        </form>

        <section className="flex flex-col gap-4" aria-labelledby="journeys-heading">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <h2 id="journeys-heading" className="text-[22px] leading-7 font-semibold">
                Available Journeys
              </h2>
              <span className="rounded-full bg-[#cde5ff] px-2.5 py-0.5 text-xs font-medium text-[#001d32]">
                {visibleTrips.length} {visibleTrips.length === 1 ? 'journey' : 'journeys'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted">Sort by:</span>
              <div
                role="group"
                aria-label="Sort journeys"
                className="inline-flex flex-wrap gap-1 rounded-md border border-line bg-white p-1"
              >
                {sortOptions.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={sortBy === value}
                    onClick={() => {
                      setSortBy(value)
                      if (resultSource === 'list') void loadTripList(value)
                    }}
                    className={`rounded px-2.5 py-1.5 text-xs transition-colors ${
                      sortBy === value
                        ? 'bg-[#cde5ff] text-[#001d32]'
                        : 'text-muted hover:bg-page hover:text-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeSearch && (
            <p className="text-sm text-muted">
              Showing {activeSearch.departure} to {activeSearch.destination}
              {activeSearch.departureTime && ` from ${formatDeparture(activeSearch.departureTime)}`}
              <button
                type="button"
                onClick={handleResetSearch}
                className="ml-2 font-medium text-primary hover:underline"
              >
                Clear filters
              </button>
            </p>
          )}

          {status && (
            <p
              role="alert"
              className="rounded-md border border-line bg-white px-3 py-2.5 text-sm text-muted"
            >
              {status}
            </p>
          )}

          {loading ? (
            <div role="status" className="rounded-lg border border-line bg-white p-8 text-center">
              <p className="text-sm text-muted">Loading journeys…</p>
            </div>
          ) : visibleTrips.length > 0 ? (
            <div className="flex flex-col gap-4">
              {visibleTrips.map((trip, index) => {
                const isFull = Number(trip.available_seats) <= 0

                return (
                  <article
                    key={trip.id ?? `${trip.departure}-${trip.destination}-${index}`}
                    className={`rounded-lg border border-line p-5 shadow-sm transition-colors md:p-6 ${
                      isFull ? 'bg-[#f6fafd]' : 'bg-white hover:border-[#7cc4e8]'
                    }`}
                  >
                    <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
                      <div className="flex flex-col gap-3 lg:col-span-9">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="rounded bg-[#cde5ff] px-2.5 py-1 font-mono text-sm font-medium tabular-nums text-primary">
                            {formatDeparture(trip.departure_time)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                          <span>{trip.departure}</span>
                          <span className="text-muted">
                            <Icon name="arrowRight" size={20} />
                          </span>
                          <span>{trip.destination}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-line pt-4 lg:col-span-3 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
                        <div className="flex flex-col gap-1 lg:items-end">
                          <span className="text-[22px] font-semibold tabular-nums text-primary">
                            {formatPrice(trip.price)}
                            <span className="text-sm font-normal text-muted">/person</span>
                          </span>
                          <span
                            role="status"
                            className={`inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-xs tabular-nums lg:self-end ${
                              isFull ? 'bg-[#ffeDEB] text-[#611117]' : 'bg-[#cde5ff] text-[#001d32]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`size-1.5 rounded-full ${
                                isFull ? 'bg-[#d96c6c]' : 'bg-primary'
                              }`}
                            />
                            {isFull
                              ? 'Fully Booked'
                              : `${trip.available_seats} ${
                                  Number(trip.available_seats) === 1 ? 'seat' : 'seats'
                                } left`}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={isFull}
                          onClick={() => setSelectedTrip(trip)}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#075985] disabled:cursor-not-allowed disabled:bg-[#eff1f6] disabled:text-muted"
                        >
                          {isFull ? 'Fully Booked' : 'View Details'}
                          {!isFull && <Icon name="arrowRight" size={18} />}
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-lg border border-line bg-white p-8 text-center md:p-12">
              <span className="grid size-12 place-items-center rounded-full bg-[#eff1f6] text-muted">
                <Icon name="commute" size={24} />
              </span>
              <div className="flex max-w-md flex-col gap-1">
                <h3 className="font-semibold">No journeys found</h3>
                <p className="text-sm text-muted">
                  No journeys match your current search. Try changing your departure, destination,
                  or departure time.
                </p>
              </div>
              {activeSearch && (
                <button
                  type="button"
                  onClick={handleResetSearch}
                  className="rounded-md bg-[#cde5ff] px-4 py-2.5 text-sm font-medium text-[#001d32] transition hover:bg-[#c0e8ff]"
                >
                  Show All Journeys
                </button>
              )}
            </div>
          )}
        </section>
      </section>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-3 border-t border-line bg-white md:hidden"
      >
        <Link
          to="/journeys"
          aria-current="page"
          className="flex flex-col items-center justify-center gap-0.5 text-primary"
        >
          <Icon name="search" size={20} />
          <span className="text-xs">Search</span>
        </Link>
        <span
          aria-disabled="true"
          title="Coming soon"
          className="flex flex-col items-center justify-center gap-0.5 text-muted opacity-70"
        >
          <Icon name="addCircle" size={20} />
          <span className="text-xs">Publish</span>
        </span>
        <span
          aria-disabled="true"
          title="Coming soon"
          className="flex flex-col items-center justify-center gap-0.5 text-muted opacity-70"
        >
          <Icon name="dashboard" size={20} />
          <span className="text-xs">Dashboard</span>
        </span>
      </nav>

      {selectedTrip && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="journey-details-heading"
            className="w-full max-w-md rounded-xl border border-line bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="journey-details-heading" className="text-xl font-semibold">
                Journey details
              </h2>
              <button
                type="button"
                onClick={() => setSelectedTrip(null)}
                aria-label="Close details"
                className="grid size-9 place-items-center rounded-full text-muted hover:bg-page"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-sm">
              <p className="text-lg font-semibold">
                {selectedTrip.departure} <span className="text-muted">→</span>{' '}
                {selectedTrip.destination}
              </p>
              <p className="text-muted">{formatDeparture(selectedTrip.departure_time)}</p>
              <p>
                {selectedTrip.available_seats} available{' '}
                {Number(selectedTrip.available_seats) === 1 ? 'seat' : 'seats'}
              </p>
              <p className="text-lg font-semibold text-primary">
                {formatPrice(selectedTrip.price)} / person
              </p>
            </div>
            <p className="mt-5 text-xs text-muted">
              Booking requests are not available in this page yet.
            </p>
          </section>
        </div>
      )}
    </main>
  )
}

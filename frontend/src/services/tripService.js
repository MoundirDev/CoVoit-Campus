import { get } from './api'
import { getAccessToken } from './authService'

export function getTrips(sortBy) {
  return get('/get_trips', { sort_by: sortBy }, getAccessToken())
}

export function searchTrips({ departure, destination }) {
  return get('/search-trips', { departure, destination }, getAccessToken())
}

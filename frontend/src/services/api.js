const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

async function request(method, path, { body, queryParams, token } = {}) {
  const query = queryParams ? new URLSearchParams(queryParams).toString() : ''
  const url = `${API_URL}${path}${query ? `?${query}` : ''}`
  let response
  try {
    response = await fetch(url, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
  } catch {
    throw new Error('Cannot reach the server. Please try again.')
  }

  const data = await response.json().catch(() => ({}))
  if (response.status === 401 && token) {
    // The session expired: forget the token and go back to the login page.
    localStorage.removeItem('access_token')
    sessionStorage.removeItem('access_token')
    window.location.replace('/login')
  }
  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string' ? data.detail : 'The request failed. Check your details.',
    )
  }
  return data
}

export function get(path, queryParams, token) {
  return request('GET', path, { queryParams, token })
}

export function post(path, body, token) {
  return request('POST', path, { body, token })
}

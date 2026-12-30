const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function post(path, body) {
  let response
  try {
    response = await fetch(API_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server. Please try again.')
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string' ? data.detail : 'The request failed. Check your details.',
    )
  }
  return data
}

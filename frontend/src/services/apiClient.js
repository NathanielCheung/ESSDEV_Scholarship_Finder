import { API_BASE_URL } from '../config/env.js'

// Sends a request to the backend API and returns the JSON response.
// Example: const scholarships = await apiRequest('/scholarships')
export async function apiRequest(path, options = {}) {
  // Content-Type is only needed when sending a body. Setting it on a GET makes
  // the browser send an extra CORS preflight request before every call.
  const defaultHeaders = options.body === undefined ? {} : { 'Content-Type': 'application/json' }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json()
}

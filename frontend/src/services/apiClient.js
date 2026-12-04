import { API_BASE_URL } from '../config/env.js'

// Sends a request to the backend API and returns the JSON response.
// Example: const scholarships = await apiRequest('/scholarships')
export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json()
}

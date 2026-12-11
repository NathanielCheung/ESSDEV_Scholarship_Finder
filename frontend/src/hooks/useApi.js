import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiClient.js'

// Loads data from the backend and tracks loading and error state.
// Example: const { data, loading, error } = useApi('/scholarships')
export function useApi(path) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError(null)

    apiRequest(path)
      .then((result) => {
        if (!ignore) setData(result)
      })
      .catch((err) => {
        if (!ignore) setError(err)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [path])

  return { data, loading, error }
}

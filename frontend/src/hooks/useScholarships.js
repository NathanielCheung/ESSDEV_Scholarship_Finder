import { useCallback, useEffect, useState } from 'react'
import { getScholarships } from '../services/scholarshipService.js'

const LOADING = { status: 'loading', scholarships: [], error: null }

// Loads scholarships from the backend.
// Example: const { status, scholarships, error, reload } = useScholarships()
// status is 'loading', 'success' or 'error'. reload() tries the request again.
export function useScholarships() {
  const [state, setState] = useState(LOADING)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getScholarships({ signal: controller.signal })
      .then((scholarships) => setState({ status: 'success', scholarships, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({ status: 'error', scholarships: [], error })
      })

    return () => controller.abort()
  }, [attempt])

  const reload = useCallback(() => {
    setState(LOADING)
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, reload }
}

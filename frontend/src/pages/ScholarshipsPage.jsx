import EmptyState from '../components/feedback/EmptyState.jsx'
import ErrorState from '../components/feedback/ErrorState.jsx'
import LoadingState from '../components/feedback/LoadingState.jsx'
import ScholarshipCard from '../components/scholarships/ScholarshipCard.jsx'
import { useScholarships } from '../hooks/useScholarships.js'

export default function ScholarshipsPage() {
  const { status, scholarships, error, reload } = useScholarships()

  return (
    <section>
      <h1 className="text-2xl font-bold">Discover</h1>
      <p className="mt-2 text-gray-600">Browse verified scholarships and awards at Queen's.</p>

      <div className="mt-6">
        {status === 'loading' && <LoadingState />}

        {status === 'error' && (
          <ErrorState
            title="Scholarships could not be loaded"
            message="Check that the API is running, then try again."
            details={error.message}
            onRetry={reload}
          />
        )}

        {status === 'success' && scholarships.length === 0 && (
          <EmptyState
            title="No scholarships to show yet"
            description="The server returned no scholarships. They will appear here once records are added."
          />
        )}

        {status === 'success' && scholarships.length > 0 && (
          <>
            <p className="mb-4 text-sm text-gray-600">
              {scholarships.length} {scholarships.length === 1 ? 'scholarship' : 'scholarships'}
            </p>
            <ul className="grid gap-4 sm:grid-cols-2">
              {scholarships.map((scholarship) => (
                <li key={scholarship.id}>
                  <ScholarshipCard scholarship={scholarship} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}

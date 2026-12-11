// Placeholder cards shown while a list is loading.
export default function LoadingState({ label = 'Loading scholarships' }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <ul aria-hidden="true" className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <li
            key={i}
            className="h-52 animate-pulse rounded-lg border border-gray-200 bg-gray-100 motion-reduce:animate-none"
          />
        ))}
      </ul>
    </div>
  )
}

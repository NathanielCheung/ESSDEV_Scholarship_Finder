// Shown when a request fails. Pass onRetry to show a "Try again" button.
export default function ErrorState({ title, message, details, onRetry }) {
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-6">
      <h2 className="text-lg font-semibold text-red-700">{title}</h2>
      {message && <p className="mt-1 text-gray-700">{message}</p>}
      {details && <p className="mt-2 text-sm text-gray-500">Details: {details}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Try again
        </button>
      )}
    </div>
  )
}

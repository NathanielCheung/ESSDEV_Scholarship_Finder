// Shown when a request worked but there is nothing to list.
export default function EmptyState({ title, description }) {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mx-auto mt-1 max-w-prose text-gray-600">{description}</p>}
    </div>
  )
}

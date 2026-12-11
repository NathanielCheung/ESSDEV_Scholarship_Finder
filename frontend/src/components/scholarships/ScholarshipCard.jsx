import { formatAmount, formatDeadline, safeExternalUrl } from './formatScholarship.js'

function Field({ label, value, fallback }) {
  return (
    <div>
      <dt className="text-gray-500">{label}</dt>
      <dd className={value ? 'font-medium text-gray-900' : 'italic text-gray-500'}>
        {value ?? fallback}
      </dd>
    </div>
  )
}

// Summary of one scholarship. Takes a scholarship from scholarshipService.js,
// so it works on any page that has a list of them.


//   scholarship  the scholarship to show
//   headingAs    heading element for the title, 'h2' by default; match the page's outline
//   children     optional extra content in the footer, such as a Save button
export default function ScholarshipCard({ scholarship, headingAs: Heading = 'h2', children }) {
  const { title, provider, amount, currency, deadline, eligibility, url } = scholarship
  const link = safeExternalUrl(url)

  return (
    <article className="flex h-full flex-col rounded-lg border border-gray-200 bg-white p-5">
      <Heading className="text-lg font-semibold leading-snug">{title ?? 'Untitled scholarship'}</Heading>
      <p className={provider ? 'mt-1 text-sm text-gray-600' : 'mt-1 text-sm italic text-gray-500'}>
        {provider ?? 'Provider not listed'}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-gray-100 pt-4 text-sm">
        <Field label="Amount" value={formatAmount(amount, currency)} fallback="Not listed" />
        <Field label="Deadline" value={formatDeadline(deadline)} fallback="Not listed" />
        <div className="col-span-2">
          <dt className="text-gray-500">Eligibility</dt>
          <dd>
            {eligibility.length > 0 ? (
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-gray-900">
                {eligibility.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <span className="italic text-gray-500">No eligibility details listed</span>
            )}
          </dd>
        </div>
      </dl>

      {(link || children) && (
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-4 text-sm">
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 hover:underline"
            >
              View on provider site
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {children}
        </div>
      )}
    </article>
  )
}

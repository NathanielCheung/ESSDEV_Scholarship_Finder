import { Link } from 'react-router'

export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-xl font-semibold">
          Scholarship Finder
        </Link>
        <span className="text-sm text-gray-500">ESSDev</span>
      </div>
    </header>
  )
}

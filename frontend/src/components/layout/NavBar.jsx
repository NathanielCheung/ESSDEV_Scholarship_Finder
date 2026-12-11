import { NavLink } from 'react-router'

// To add a link to the nav bar later, add an entry to this list.
const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/discover', label: 'Discover' },
  { to: '/matches', label: 'Matches' },
  { to: '/tracker', label: 'Tracker' },
  { to: '/profile', label: 'Profile' },
]

export default function NavBar() {
  return (
    <nav className="border-b border-gray-200 bg-gray-50">
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 sm:px-4">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive
                  ? 'inline-block border-b-2 border-blue-600 px-1.5 py-3 text-sm font-medium text-blue-600 sm:px-3'
                  : 'inline-block border-b-2 border-transparent px-1.5 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 sm:px-3'
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

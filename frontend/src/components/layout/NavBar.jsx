import { NavLink } from 'react-router'

// To add a link to the nav bar later, add an entry to this list.
const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/scholarships', label: 'Scholarships' },
  { to: '/tracker', label: 'Tracker' },
]

export default function NavBar() {
  return (
    <nav className="border-b border-gray-200 bg-gray-50">
      <ul className="mx-auto flex max-w-6xl gap-1 px-4">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive
                  ? 'inline-block border-b-2 border-blue-600 px-3 py-3 text-sm font-medium text-blue-600'
                  : 'inline-block border-b-2 border-transparent px-3 py-3 text-sm font-medium text-gray-600 hover:text-gray-900'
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

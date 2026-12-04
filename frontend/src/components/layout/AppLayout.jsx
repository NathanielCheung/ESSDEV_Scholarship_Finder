import { Outlet } from 'react-router'
import Header from './Header.jsx'
import NavBar from './NavBar.jsx'

// The shared frame for every page: header, navigation, then the page.
export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <NavBar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}

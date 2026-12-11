import { Navigate, Route, Routes } from 'react-router'
import AppLayout from './components/layout/AppLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import ScholarshipsPage from './pages/ScholarshipsPage.jsx'
import MatchesPage from './pages/MatchesPage.jsx'
import TrackerPage from './pages/TrackerPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<HomePage />} />
        <Route path="discover" element={<ScholarshipsPage />} />
        <Route path="matches" element={<MatchesPage />} />
        <Route path="tracker" element={<TrackerPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

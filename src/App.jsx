
import { useCallback, useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import LandingPage from './pages/Landing/LandingPage'
import CoursesPage from './pages/Courses/CoursesPage'
import CourseDetailsPage from './pages/Courses/CourseDetailsPage'
import VerifyCertificatePage from './pages/Certificates/VerifyCertificatePage'
import LoginPage from './pages/Auth/LoginPage'
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/Auth/ResetPasswordPage'
import AdminPage from './pages/Admin/AdminPage'
import AdminResourcePage from './pages/Admin/AdminResourcePage'
import AdminRecordPage from './pages/Admin/AdminRecordPage'
import AdminOrganizationPage from './pages/Admin/AdminOrganizationPage'
import AdminCertificateSettingsPage from './pages/Admin/AdminCertificateSettingsPage'
import AdminProfilePage from './pages/Admin/AdminProfilePage'
import api, { clearApiCache } from './services/api'

function ProtectedAdmin({ user, loading, onLogout, onUpdateUser }) {
  const location = useLocation()
  const managementRoute = location.pathname.match(/^\/admin\/manage\/([^/]+)(?:\/([^/]+))?\/?$/)
  const resource = managementRoute?.[1]
  const recordId = managementRoute?.[2]
  if (loading) return <main className="admin-loading">Vérification de votre session…</main>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (location.pathname === '/admin/profile') {
    return <AdminProfilePage user={user} onLogout={onLogout} onUpdateUser={onUpdateUser} />
  }
  if (resource === 'organization' && !recordId) {
    return <AdminOrganizationPage user={user} onLogout={onLogout} />
  }
  if (resource === 'certificate-settings' && !recordId) {
    return <AdminCertificateSettingsPage user={user} onLogout={onLogout} />
  }
  if (recordId) {
    return <AdminRecordPage user={user} onLogout={onLogout} resourceName={resource} recordId={recordId} />
  }
  return location.pathname.startsWith('/admin/manage/')
    ? <AdminResourcePage key={location.pathname} user={user} onLogout={onLogout} />
    : <AdminPage user={user} onLogout={onLogout} />
}

function RouteRobots() {
  const { pathname } = useLocation()

  useEffect(() => {
    const robots = document.head.querySelector('meta[name="robots"]')
    if (robots) {
      const privatePage = /^\/(admin(?:\/|$)|login\/?$|forgot-password\/?$|reset-password\/?$)/.test(pathname)
      robots.setAttribute('content', privatePage ? 'noindex,nofollow' : pathname === '/verify' ? 'noindex,follow' : 'index,follow')
    }
  }, [pathname])

  return null
}

function App() {
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(
    () => Boolean(localStorage.getItem('edutrain_access_token')),
  )

  useEffect(() => {
    const token = localStorage.getItem('edutrain_access_token')
    if (!token) return
    api.get('/auth/me')
      .then(({ data }) => setUser(data))
      .catch(() => localStorage.removeItem('edutrain_access_token'))
      .finally(() => setCheckingSession(false))
  }, [])

  const handleLogin = useCallback((response) => {
    clearApiCache()
    localStorage.setItem('edutrain_access_token', response.access_token)
    setUser(response.user)
  }, [])

  const handleLogout = useCallback(() => {
    clearApiCache()
    localStorage.removeItem('edutrain_access_token')
    setUser(null)
  }, [])

  const handleProfileUpdate = useCallback((updatedUser) => {
    setUser(updatedUser)
  }, [])

  return (
    <>
      <RouteRobots />
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        duration={4000}
      />

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:slug" element={<CourseDetailsPage />} />
        <Route path="/login" element={<LoginPage user={user} onLogin={handleLogin} />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/admin" element={<ProtectedAdmin user={user} loading={checkingSession} onLogout={handleLogout} onUpdateUser={handleProfileUpdate} />} />
        <Route path="/admin/profile" element={<ProtectedAdmin user={user} loading={checkingSession} onLogout={handleLogout} onUpdateUser={handleProfileUpdate} />} />
        <Route path="/admin/manage/:resource" element={<ProtectedAdmin user={user} loading={checkingSession} onLogout={handleLogout} onUpdateUser={handleProfileUpdate} />} />
        <Route path="/admin/manage/:resource/:id" element={<ProtectedAdmin user={user} loading={checkingSession} onLogout={handleLogout} onUpdateUser={handleProfileUpdate} />} />
        <Route path="/admin/manage/:resource/:id/*" element={<ProtectedAdmin user={user} loading={checkingSession} onLogout={handleLogout} onUpdateUser={handleProfileUpdate} />} />
        <Route path="/admin/manage/*" element={<ProtectedAdmin user={user} loading={checkingSession} onLogout={handleLogout} onUpdateUser={handleProfileUpdate} />} />
        <Route path="/verify" element={<VerifyCertificatePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App

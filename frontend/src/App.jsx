import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { api } from './lib/api'
import { clearAuth, getAuth, updateAuthUser } from './lib/auth'
import { syncTenantFromUser } from './lib/tenant'
import KecamatanRecapPage from './pages/KecamatanRecapPage'
import KecamatanProfileEditPage from './pages/KecamatanProfileEditPage'
import KecamatanNewsPage from './pages/KecamatanNewsPage'
import KecamatanPotenciesPage from './pages/KecamatanPotenciesPage'
import KecamatanInfrastructuresPage from './pages/KecamatanInfrastructuresPage'
import KecamatanServicesPage from './pages/KecamatanServicesPage'
import KecamatanStatistikPage from './pages/KecamatanStatistikPage'
import KecamatanSettingsPage from './pages/KecamatanSettingsPage'
import LoginPage from './pages/LoginPage'
import PublicInfrastructureDetailPage from './pages/PublicInfrastructureDetailPage'
import PublicInfrastructuresPage from './pages/PublicInfrastructuresPage'
import PublicNewsDetailPage from './pages/PublicNewsDetailPage'
import PublicNewsPage from './pages/PublicNewsPage'
import PublicPotencyDetailPage from './pages/PublicPotencyDetailPage'
import PublicPotenciesPage from './pages/PublicPotenciesPage'
import PublicProfilePage from './pages/PublicProfilePage'
import PublicProfilPage from './pages/PublicProfilPage'
import PublicServicesPage from './pages/PublicServicesPage'
import PublicStatistikPage from './pages/PublicStatistikPage'

function ProtectedRoute({ children, allowedRoles, auth }) {
  if (auth.loading) {
    return <p className="container page">Memeriksa sesi...</p>
  }

  if (!auth.data?.token) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(auth.data.user?.role)) {
    return <Navigate to="/" replace />
  }

  return children
}

function App() {
  const [auth, setAuth] = useState({
    loading: true,
    data: null,
  })

  useEffect(() => {
    const bootstrapAuth = async () => {
      const savedAuth = getAuth()

      if (!savedAuth?.token) {
        setAuth({ loading: false, data: null })
        return
      }

      try {
        const response = await api.get('/auth/me')
        updateAuthUser(response.data.data)
        syncTenantFromUser(response.data.data)
        setAuth({
          loading: false,
          data: {
            ...savedAuth,
            user: response.data.data,
          },
        })
      } catch {
        clearAuth()
        setAuth({ loading: false, data: null })
      }
    }

    bootstrapAuth()
  }, [])

  return (
    <Routes>
      {/* Public Kecamatan Routes */}
      <Route path="/" element={<PublicProfilePage />} />
      <Route path="/profil" element={<PublicProfilPage />} />
      <Route path="/news" element={<PublicNewsPage />} />
      <Route path="/news/:id" element={<PublicNewsDetailPage />} />
      <Route path="/potencies" element={<PublicPotenciesPage />} />
      <Route path="/potencies/:id" element={<PublicPotencyDetailPage />} />
      <Route path="/infrastructures" element={<PublicInfrastructuresPage />} />
      <Route path="/infrastructures/:id" element={<PublicInfrastructureDetailPage />} />
      <Route path="/layanan" element={<PublicServicesPage />} />
      <Route path="/statistik" element={<PublicStatistikPage />} />

      {/* Auth */}
      <Route path="/login" element={<LoginPage setAuth={setAuth} />} />

      {/* Admin Kecamatan Routes */}
      <Route
        path="/kecamatan"
        element={
          <ProtectedRoute allowedRoles={['super_admin_kecamatan']} auth={auth}>
            <KecamatanRecapPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kecamatan/rekap-news"
        element={
          <ProtectedRoute allowedRoles={['super_admin_kecamatan']} auth={auth}>
            <KecamatanRecapPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kecamatan/news"
        element={
          <ProtectedRoute allowedRoles={['super_admin_kecamatan']} auth={auth}>
            <KecamatanNewsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kecamatan/potencies"
        element={
          <ProtectedRoute allowedRoles={['super_admin_kecamatan']} auth={auth}>
            <KecamatanPotenciesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kecamatan/infrastructures"
        element={
          <ProtectedRoute allowedRoles={['super_admin_kecamatan']} auth={auth}>
            <KecamatanInfrastructuresPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kecamatan/services"
        element={
          <ProtectedRoute allowedRoles={['super_admin_kecamatan']} auth={auth}>
            <KecamatanServicesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kecamatan/profile"
        element={
          <ProtectedRoute allowedRoles={['super_admin_kecamatan']} auth={auth}>
            <KecamatanProfileEditPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kecamatan/statistik"
        element={
          <ProtectedRoute allowedRoles={['super_admin_kecamatan']} auth={auth}>
            <KecamatanStatistikPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kecamatan/settings"
        element={
          <ProtectedRoute allowedRoles={['super_admin_kecamatan']} auth={auth}>
            <KecamatanSettingsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App

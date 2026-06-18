import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Eye } from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import { useTheme } from '../hooks/useTheme'
import { clearAuth } from '../lib/auth'
import { api } from '../lib/api'

export default function AdminNavbar({ region }) {
  const navigate = useNavigate()
  const { themeDark, toggleTheme } = useTheme()

  const onLogout = async () => {
    const confirmed = window.confirm('Apakah Anda yakin ingin keluar?')
    if (!confirmed) return
    try {
      await api.post('/auth/logout')
    } catch {
      // ignore
    } finally {
      clearAuth()
      navigate('/login')
      window.location.reload()
    }
  }

  return (
    <header className="sticky top-0 left-0 w-full h-16 bg-white dark:bg-[#1a1a1e] border-b border-gray-200 dark:border-gray-800 z-40 flex items-center justify-between px-4 md:px-6 shadow-sm">
      {/* Brand / Logo */}
      <Link to="/kecamatan" className="flex items-center gap-3">
        <img
          src="/Tasikmalaya-logo.png"
          alt="Logo Kecamatan"
          className="w-6 h-8 object-contain"
        />
        <div className="flex flex-col">
          <span className="text-[9px] uppercase tracking-wider font-extrabold text-gray-400 dark:text-gray-500 leading-none">
            Panel Admin Kecamatan
          </span>
          <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 mt-1">
            {region?.name || 'Kecamatan Cibeureum'}
          </span>
        </div>
      </Link>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* View Public Web Link */}
        <Link
          to="/"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900/50 dark:hover:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-[#2196F3]" />
          <span>Lihat Web Publik</span>
        </Link>

        {/* Divider */}
        <span className="hidden sm:inline w-px h-5 bg-gray-200 dark:bg-gray-800" />

        {/* Theme Toggle */}
        <div className="flex items-center">
          <ThemeToggle isScrolled={true} themeDark={themeDark} onToggle={toggleTheme} />
        </div>

        {/* Divider */}
        <span className="w-px h-5 bg-gray-200 dark:bg-gray-800" />

        {/* Logout Button */}
        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/30 border border-red-100 dark:border-red-900/20 hover:border-red-200 dark:hover:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Keluar Sesi</span>
        </button>
      </div>
    </header>
  )
}

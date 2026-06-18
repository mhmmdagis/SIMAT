import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import {
  LogOut,
  Eye,
  LayoutDashboard,
  Info,
  Building2,
  Leaf,
  Newspaper,
  BarChart2,
  Database,
  Settings,
  Bell,
  Search,
  Plus,
  Globe,
  User,
  ChevronDown,
  MapPin,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import { useTheme } from '../hooks/useTheme'
import { getAuth, clearAuth } from '../lib/auth'
import { api } from '../lib/api'
import { useRegionProfile } from '../hooks/useRegionProfile'

export default function AdminLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { themeDark, toggleTheme } = useTheme()
  const { region } = useRegionProfile()
  const [showQuickAction, setShowQuickAction] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('keyword') || ''

  const searchSupportedPaths = [
    '/kecamatan/services',
    '/kecamatan/news',
    '/kecamatan/infrastructures',
    '/kecamatan/potencies'
  ]
  const isSearchSupported = searchSupportedPaths.some(path => location.pathname.startsWith(path))

  const getSearchPlaceholder = () => {
    if (!isSearchSupported) return 'Pencarian tidak tersedia di halaman ini'
    if (location.pathname.startsWith('/kecamatan/services')) return 'Cari layanan publik...'
    if (location.pathname.startsWith('/kecamatan/news')) return 'Cari berita atau agenda...'
    if (location.pathname.startsWith('/kecamatan/infrastructures')) return 'Cari sarana atau prasarana...'
    if (location.pathname.startsWith('/kecamatan/potencies')) return 'Cari potensi desa...'
    return 'Cari...'
  }

  const handleSearchChange = (val) => {
    setSearchParams(prev => {
      if (val) {
        prev.set('keyword', val)
      } else {
        prev.delete('keyword')
      }
      return prev
    }, { replace: true })
  }

  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [hasUnread, setHasUnread] = useState(false)
  const [notifications, setNotifications] = useState([])

  const formatRelativeTime = (dateString) => {
    if (!dateString) return 'Baru saja'
    const now = new Date()
    const date = new Date(dateString)
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return 'Baru saja'
    if (diffMins < 60) return `${diffMins} menit lalu`
    if (diffHours < 24) return `${diffHours} jam lalu`
    return `${diffDays} hari lalu`
  }

  const fetchNotifications = async () => {
    try {
      const [newsRes, infraRes, potencyRes] = await Promise.allSettled([
        api.get('/kecamatan/feed/news'),
        api.get('/kecamatan/feed/infrastructures'),
        api.get('/kecamatan/feed/potencies')
      ])

      const list = []

      if (newsRes.status === 'fulfilled' && newsRes.value.data.data) {
        newsRes.value.data.data.forEach(n => {
          list.push({
            id: `news_${n.id}`,
            title: 'Berita Baru',
            desc: `${n.region_name || 'Admin Kelurahan'} menerbitkan berita baru: "${n.title}"`,
            created_at: n.created_at,
          })
        })
      }

      if (infraRes.status === 'fulfilled' && infraRes.value.data.data) {
        infraRes.value.data.data.forEach(i => {
          list.push({
            id: `infra_${i.id}`,
            title: 'Sarana Baru',
            desc: `${i.region_name || 'Admin Kelurahan'} menambahkan sarana baru: "${i.name}" (${i.category})`,
            created_at: i.created_at,
          })
        })
      }

      if (potencyRes.status === 'fulfilled' && potencyRes.value.data.data) {
        potencyRes.value.data.data.forEach(p => {
          list.push({
            id: `potency_${p.id}`,
            title: 'Potensi Wilayah',
            desc: `${p.region_name || 'Admin Kelurahan'} mengidentifikasi potensi desa baru: "${p.name}"`,
            created_at: p.created_at,
          })
        })
      }

      list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

      const readIds = JSON.parse(localStorage.getItem('read_notification_ids') || '[]')
      const deletedIds = JSON.parse(localStorage.getItem('deleted_notification_ids') || '[]')

      const activeNotifications = list
        .filter(n => !deletedIds.includes(n.id))
        .slice(0, 10)
        .map(n => ({
          id: n.id,
          title: n.title,
          desc: n.desc,
          time: formatRelativeTime(n.created_at),
          unread: !readIds.includes(n.id)
        }))

      setNotifications(activeNotifications)
      setHasUnread(activeNotifications.some(n => n.unread))
    } catch (err) {
      console.error('Gagal mengambil feed notifikasi:', err)
    }
  }

  const notificationsRef = useRef(null)

  useEffect(() => {
    const authData = getAuth()
    if (authData?.token) {
      fetchNotifications()
      const interval = setInterval(fetchNotifications, 10000)
      return () => clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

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

  // Sidebar Menu Items
  const menuItems = [
    { to: '/kecamatan', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/kecamatan/profile', label: 'Profil Kecamatan', icon: Info },
    { to: '/kecamatan/infrastructures', label: 'Sarana & Prasarana', icon: Building2 },
    { to: '/kecamatan/services', label: 'Layanan Publik', icon: Globe },
    { to: '/kecamatan/news', label: 'Berita & Agenda', icon: Newspaper },
    { to: '/kecamatan/statistik', label: 'Statistik', icon: BarChart2 },
    { to: '/kecamatan/rekap-news', label: 'Rekap Desa', icon: Database },
    { to: '/kecamatan/settings', label: 'Pengaturan', icon: Settings },
  ]

  const activeItem = menuItems.find(item => {
    if (item.to === '/kecamatan') {
      return location.pathname === '/kecamatan' || location.pathname === '/kecamatan/'
    }
    return location.pathname.startsWith(item.to)
  }) || menuItems[0]

  const auth = getAuth()
  const displayName = auth?.user?.name || 'Budi Santoso'
  const displayRole = auth?.user?.role === 'super_admin_kecamatan' ? 'Administrator' : 'Staf Kecamatan'

  return (
    <div className="flex min-h-screen bg-[#F4F6FA] dark:bg-[#0F1014] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* ── BACKDROP OVERLAY (Mobile only) ── */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 dark:bg-black/60 z-35 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ── SIDEBAR ── */}
      <aside className={`w-[260px] bg-[#F5F7FB] dark:bg-[#15161C] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between shrink-0 fixed top-0 bottom-0 left-0 z-40 transition-all duration-300 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        
        {/* Sidebar Header */}
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-11 bg-[#005CAF] rounded-xl flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
              <img
                src="/Tasikmalaya-logo.png"
                alt="Logo Tasikmalaya"
                className="w-7 h-8 object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-extrabold text-[#005CAF] dark:text-[#54A0FE] tracking-tight truncate leading-none mb-1">
                Kecamatan Admin
              </span>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase leading-none">
                Sistem Informasi
              </span>
            </div>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto">
          {menuItems.map(item => {
            const isSelected = activeItem.to === item.to
            const Icon = item.icon

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold tracking-wide transition-all duration-200 ${
                  isSelected
                    ? 'bg-[#3B82F6] dark:bg-[#54A0FE]/15 text-white dark:text-[#54A0FE] shadow-sm'
                    : 'text-slate-500 hover:bg-slate-200/50 dark:text-slate-450 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 transition-colors ${isSelected ? 'text-white dark:text-[#54A0FE]' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between gap-2 px-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0 overflow-hidden flex items-center justify-center">
                <img
                  src="/camat-photo.png"
                  alt="Avatar"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none'
                  }}
                />
                <User className="w-5 h-5 text-slate-400 dark:text-slate-500" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate leading-tight">
                  {displayName}
                </span>
                <span className="text-[9px] font-semibold text-slate-450 dark:text-slate-500 truncate mt-0.5">
                  {displayRole}
                </span>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="w-7 h-7 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-850 text-slate-400 hover:text-red-500 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
              title="Keluar Sesi"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="flex-1 lg:pl-[260px] flex flex-col min-w-0">
        
        {/* Top Header Navbar */}
        <header className="h-[76px] bg-[#F4F6FA] dark:bg-[#0F1014] px-4 sm:px-8 flex items-center justify-between sticky top-0 z-25 transition-colors duration-300">
          
          {/* Menu Toggle & Combined Search box */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-[220px] sm:max-w-[480px] lg:max-w-[700px] mr-4">
            {/* Hamburger Toggle Button */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-850 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/80 shrink-0 cursor-pointer"
              title="Menu Navigasi"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Combined Search & Actions box */}
            <div className="flex items-center gap-3 bg-[#EBF2FC] dark:bg-[#15161C] border border-transparent dark:border-slate-800 rounded-2xl px-4 py-2 w-full transition-all">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={getSearchPlaceholder()}
              disabled={!isSearchSupported}
              className={`bg-transparent border-none outline-none text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 w-full ${
                !isSearchSupported ? 'cursor-not-allowed opacity-60' : ''
              }`}
            />
            {/* Notification Icon nested inside */}
            <div className="flex items-center gap-3 shrink-0 ml-2 border-l border-slate-350/30 pl-3">
              {/* Notification Bell Dropdown */}
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => {
                    setShowNotifications(!showNotifications)
                  }}
                  className="relative text-slate-450 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer flex items-center justify-center p-1 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800/80"
                  title="Notifikasi"
                >
                  <Bell className="w-4 h-4" />
                  {hasUnread && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-[#15161C]" />
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-850 dark:text-slate-200">Notifikasi</span>
                      {hasUnread && (
                        <button
                          onClick={() => {
                            const readIds = JSON.parse(localStorage.getItem('read_notification_ids') || '[]')
                            const currentIds = notifications.map(n => n.id)
                            const updatedReadIds = Array.from(new Set([...readIds, ...currentIds]))
                            localStorage.setItem('read_notification_ids', JSON.stringify(updatedReadIds))
                            setHasUnread(false)
                            setNotifications(prev => prev.map(n => ({ ...n, unread: false })))
                          }}
                          className="text-[10px] font-bold text-blue-500 hover:text-blue-600 dark:hover:text-[#54A0FE] cursor-pointer"
                        >
                          Tandai dibaca
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1">
                      {notifications.length > 0 ? (
                        notifications.map((item) => (
                          <div
                            key={item.id}
                            className={`px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors border-b border-slate-50 dark:border-slate-800/40 last:border-0 ${
                              item.unread ? 'bg-blue-50/20 dark:bg-[#54A0FE]/5' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300">{item.title}</span>
                              <span className="text-[9px] font-medium text-slate-400 dark:text-slate-500">{item.time}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
                          <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 mb-2">
                            <Bell className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                          </div>
                          <p className="text-xs font-bold text-slate-400 dark:text-slate-500">Tidak ada notifikasi</p>
                        </div>
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <div className="px-4 pt-2 pb-1 border-t border-slate-100 dark:border-slate-800/80">
                        <button
                          onClick={() => {
                            const deletedIds = JSON.parse(localStorage.getItem('deleted_notification_ids') || '[]')
                            const currentIds = notifications.map(n => n.id)
                            const updatedDeletedIds = Array.from(new Set([...deletedIds, ...currentIds]))
                            localStorage.setItem('deleted_notification_ids', JSON.stringify(updatedDeletedIds))
                            setNotifications([])
                            setHasUnread(false)
                          }}
                          className="w-full text-center text-[10px] font-bold text-rose-500 hover:text-rose-600 cursor-pointer py-1"
                        >
                          Hapus Semua
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            </div>
          </div>

          {/* Quick Action & Controls */}
          <div className="flex items-center gap-4">
            {/* Simplified Single-Icon Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/80 cursor-pointer transition-colors"
              title={themeDark ? 'Mode Terang' : 'Mode Gelap'}
            >
              {themeDark ? (
                <Sun className="w-4 h-4 text-amber-500 animate-pulse" />
              ) : (
                <Moon className="w-4 h-4 text-slate-500 hover:text-indigo-500" />
              )}
            </button>

            {/* Divider */}
            <span className="w-px h-6 bg-slate-200 dark:bg-slate-800" />

            {/* Quick Action Button */}
            <div className="relative">
              <button
                onClick={() => setShowQuickAction(!showQuickAction)}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Quick Action</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showQuickAction ? 'rotate-180' : ''}`} />
              </button>
              
              {showQuickAction && (
                <>
                  <div className="fixed inset-0 z-35" onClick={() => setShowQuickAction(false)} />
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                    <Link
                      to="/kecamatan/news"
                      onClick={() => setShowQuickAction(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 text-blue-500" />
                      <span>Buat Berita Baru</span>
                    </Link>
                    <Link
                      to="/kecamatan/infrastructures"
                      onClick={() => setShowQuickAction(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 text-amber-500" />
                      <span>Tambah Sarana</span>
                    </Link>
                    <Link
                      to="/kecamatan/potencies"
                      onClick={() => setShowQuickAction(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Tambah Potensi</span>
                    </Link>
                  </div>
                </>
              )}
            </div>

          </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          {children}
        </main>

      </div>
    </div>
  )
}

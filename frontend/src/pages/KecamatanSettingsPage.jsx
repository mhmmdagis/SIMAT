import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import { getAuth, updateAuthUser } from '../lib/auth'
import AdminLayout from '../components/AdminLayout'
import {
  Settings,
  User,
  Shield,
  Sliders,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Bell,
  Monitor,
  Layout,
  Volume2
} from 'lucide-react'

export default function KecamatanSettingsPage() {
  const auth = getAuth()
  const [activeTab, setActiveTab] = useState('account') // 'account' | 'preferences'

  // Account Form State
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')

  // Show/Hide password toggle
  const [showPass, setShowPass] = useState(false)

  // Preferences Form State (Persisted in localStorage)
  const [prefs, setPrefs] = useState({
    autoSave: true,
    desktopNotify: false,
    compactLayout: false,
    soundAlerts: true
  })

  // Feedback State
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Populate user data from session
  useEffect(() => {
    if (auth?.user) {
      setName(auth.user.name || '')
      setUsername(auth.user.username || '')
    }

    // Load local preferences
    const storedPrefs = localStorage.getItem('kp_system_preferences')
    if (storedPrefs) {
      try {
        setPrefs(JSON.parse(storedPrefs))
      } catch (e) {
        // ignore
      }
    }
  }, [])

  // Handle Account Update
  const handleAccountSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    // Form payload
    const payload = {
      name,
      username
    }

    if (password) {
      if (password !== passwordConfirmation) {
        setError('Konfirmasi password baru tidak cocok.')
        setLoading(false)
        return
      }
      payload.password = password
      payload.password_confirmation = passwordConfirmation
    }

    try {
      const response = await api.put('/kecamatan/user/settings', payload)
      
      // Update local storage session
      updateAuthUser({
        ...auth.user,
        name: response.data.data.name,
        username: response.data.data.username
      })

      setSuccess('Pengaturan akun berhasil diperbarui.')
      setPassword('')
      setPasswordConfirmation('')

      // Refresh sidebar/navbar name after delay
      setTimeout(() => {
        window.location.reload()
      }, 1000)

    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memperbarui pengaturan akun.')
    } finally {
      setLoading(false)
    }
  }

  // Handle Preference Toggle
  const handlePreferenceToggle = (key) => {
    const newPrefs = {
      ...prefs,
      [key]: !prefs[key]
    }
    setPrefs(newPrefs)
    localStorage.setItem('kp_system_preferences', JSON.stringify(newPrefs))
    setSuccess('Preferensi sistem berhasil disimpan secara lokal.')
    setTimeout(() => setSuccess(''), 2000)
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-8 max-w-4xl">
        
        {/* Header Block */}
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Pengaturan Sistem
          </h1>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium">
            Kelola akun pengguna, keamanan, dan preferensi tampilan dashboard admin.
          </p>
        </div>

        {/* Global Alert Notification */}
        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/40 rounded-2xl text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/40 rounded-2xl text-xs">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <p className="font-semibold">{success}</p>
          </div>
        )}

        {/* Main Settings Tabs and Card Container */}
        <div className="grid gap-6 md:grid-cols-4 items-start">
          
          {/* Vertical Settings Tabs Nav Menu */}
          <div className="md:col-span-1 flex flex-row md:flex-col gap-2 p-1.5 bg-slate-100 dark:bg-[#1a1c23] border border-slate-200/50 dark:border-slate-800 rounded-2xl">
            <button
              onClick={() => setActiveTab('account')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold transition-all w-full text-left cursor-pointer ${
                activeTab === 'account'
                  ? 'bg-white dark:bg-[#252836] text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/40 dark:border-slate-700/60'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-450 dark:hover:text-slate-200'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Akun & Keamanan</span>
            </button>

            <button
              onClick={() => setActiveTab('preferences')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold transition-all w-full text-left cursor-pointer ${
                activeTab === 'preferences'
                  ? 'bg-white dark:bg-[#252836] text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/40 dark:border-slate-700/60'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-450 dark:hover:text-slate-200'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Preferensi Sistem</span>
            </button>
          </div>

          {/* Right Card Form Box */}
          <div className="md:col-span-3 bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-sm">
            
            {activeTab === 'account' ? (
              
              /* ACCOUNT & SECURITY SETTINGS */
              <form onSubmit={handleAccountSubmit} className="space-y-6">
                <div className="pb-4 border-b border-slate-100 dark:border-slate-850 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-500" />
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Pengaturan Profil Admin
                  </h3>
                </div>

                <div className="grid gap-5">
                  {/* Display Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Nama Lengkap</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Masukkan nama tampilan admin..."
                      required
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>

                  {/* Username */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Masukkan username login..."
                      required
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>

                  {/* Password Change warning divider */}
                  <div className="pt-4 border-t border-slate-150/40 dark:border-slate-800/80">
                    <span className="text-[10px] font-extrabold text-slate-450 dark:text-slate-500 uppercase tracking-wider block mb-4">Ganti Password (opsional)</span>
                  </div>

                  {/* New Password input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Password Baru</label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan password baru..."
                        className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 pr-10 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Password Confirmation */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Konfirmasi Password Baru</label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                      placeholder="Konfirmasi password baru..."
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            ) : (
              
              /* SYSTEM PREFERENCES SETTINGS */
              <div className="space-y-6">
                <div className="pb-4 border-b border-slate-100 dark:border-slate-850 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-500" />
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Preferensi Sistem Lokal
                  </h3>
                </div>

                {/* Preference Toggle Switches */}
                <div className="divide-y divide-slate-100 dark:divide-slate-850/60">
                  
                  {/* Auto Save */}
                  <div className="py-4.5 flex items-center justify-between gap-4">
                    <div className="flex gap-3">
                      <Monitor className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-white block">Draf Otomatis</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Simpan perubahan draf berita/agenda secara lokal setiap 5 menit.</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handlePreferenceToggle('autoSave')}
                      className={`w-11 h-6 rounded-full transition-all relative flex items-center p-0.5 cursor-pointer border ${
                        prefs.autoSave ? 'bg-blue-600 border-blue-600 justify-end' : 'bg-slate-200 border-slate-300 justify-start dark:bg-slate-800 dark:border-slate-700'
                      }`}
                    >
                      <span className="w-4.5 h-4.5 bg-white rounded-full shadow-sm" />
                    </button>
                  </div>

                  {/* Desktop Notifications */}
                  <div className="py-4.5 flex items-center justify-between gap-4">
                    <div className="flex gap-3">
                      <Bell className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-white block">Notifikasi Desktop</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Tampilkan alert pop-up desktop saat ada agenda baru yang didelegasikan.</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handlePreferenceToggle('desktopNotify')}
                      className={`w-11 h-6 rounded-full transition-all relative flex items-center p-0.5 cursor-pointer border ${
                        prefs.desktopNotify ? 'bg-blue-600 border-blue-600 justify-end' : 'bg-slate-200 border-slate-300 justify-start dark:bg-slate-800 dark:border-slate-700'
                      }`}
                    >
                      <span className="w-4.5 h-4.5 bg-white rounded-full shadow-sm" />
                    </button>
                  </div>

                  {/* Compact Layout */}
                  <div className="py-4.5 flex items-center justify-between gap-4">
                    <div className="flex gap-3">
                      <Layout className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-white block">Tampilan Tabel Padat</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Gunakan layout rapat tanpa border tebal untuk menampilkan daftar data.</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handlePreferenceToggle('compactLayout')}
                      className={`w-11 h-6 rounded-full transition-all relative flex items-center p-0.5 cursor-pointer border ${
                        prefs.compactLayout ? 'bg-blue-600 border-blue-600 justify-end' : 'bg-slate-200 border-slate-300 justify-start dark:bg-slate-800 dark:border-slate-700'
                      }`}
                    >
                      <span className="w-4.5 h-4.5 bg-white rounded-full shadow-sm" />
                    </button>
                  </div>

                  {/* Sound Alerts */}
                  <div className="py-4.5 flex items-center justify-between gap-4">
                    <div className="flex gap-3">
                      <Volume2 className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-white block">Bunyi Alarm Peringatan</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Putar klip audio singkat jika ada event agenda yang dimulai dalam 1 jam.</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handlePreferenceToggle('soundAlerts')}
                      className={`w-11 h-6 rounded-full transition-all relative flex items-center p-0.5 cursor-pointer border ${
                        prefs.soundAlerts ? 'bg-blue-600 border-blue-600 justify-end' : 'bg-slate-200 border-slate-300 justify-start dark:bg-slate-800 dark:border-slate-700'
                      }`}
                    >
                      <span className="w-4.5 h-4.5 bg-white rounded-full shadow-sm" />
                    </button>
                  </div>

                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </AdminLayout>
  )
}

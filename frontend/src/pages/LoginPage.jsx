import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { saveAuth } from '../lib/auth'
import { syncTenantFromUser } from '../lib/tenant'
import { User, Lock, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react'

function LoginPage({ setAuth }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/auth/login', { username, password })
      saveAuth(response.data.data)
      syncTenantFromUser(response.data.data.user)
      setAuth({ loading: false, data: response.data.data })

      if (response.data.data.user.role === 'super_admin_kecamatan') {
        navigate('/kecamatan')
      } else {
        navigate('/')
      }
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Kombinasi username atau password salah.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#F8F9FF] dark:bg-[#0F1014] text-slate-800 dark:text-slate-100 font-sans select-none">
      
      {/* ── LEFT COLUMN: COVER ── */}
      <div
        className="hidden md:flex md:w-1/2 min-h-screen relative overflow-hidden bg-cover bg-center flex-col justify-between p-16 text-white"
        style={{
          backgroundImage: 'linear-gradient(rgba(0, 53, 103, 0.82), rgba(0, 20, 50, 0.9)), url("/Kantor_Kecamatan_Cibeureum,_Tasikmalaya.jpg")'
        }}
      >
        {/* Top Header branding */}
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center p-2.5 backdrop-blur-xs border border-white/10">
            <img
              src="/Tasikmalaya-logo.png"
              alt="Logo Kabupaten"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-2xl font-black tracking-wider uppercase text-white drop-shadow-xs">
            SIMAT Admin
          </span>
        </div>

        {/* Headline text container */}
        <div className="relative z-10 max-w-[500px]">
          <h1 className="text-3xl lg:text-4xl font-extrabold font-serif leading-tight mb-4">
            Transformasi Digital Pelayanan Publik Kecamatan.
          </h1>
          <p className="text-sm text-white/80 leading-relaxed font-semibold">
            Kelola administrasi kewilayahan dengan lebih efisien, transparan, dan terintegrasi dalam satu platform pusat kendali.
          </p>
        </div>

        {/* Footer text */}
        <div className="relative z-10 text-[10px] text-white/40 font-semibold tracking-wider uppercase">
          © 2026 Sistem Informasi Kecamatan
        </div>
      </div>

      {/* ── RIGHT COLUMN: LOGIN FORM ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-16 bg-[#F8F9FF] dark:bg-[#0F1014] min-h-screen relative">
        
        {/* Floating Back Button */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-8 right-8 text-[11px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors flex items-center gap-1"
        >
          ← Kembali ke Web Publik
        </button>

        <div className="w-full max-w-[360px]">
          
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
              Selamat Datang Kembali
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold tracking-wide mt-2">
              Silakan masuk menggunakan akun administrasi Anda.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-5">
            {/* Error Message */}
            {error && (
              <div className="bg-rose-500/15 border border-rose-500/30 rounded-xl px-4 py-3 text-xs font-semibold text-rose-500 dark:text-rose-300 animate-in shake duration-300">
                {error}
              </div>
            )}

            {/* Username */}
            <div className="space-y-1.5">
              <label
                htmlFor="username"
                className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block"
              >
                Email atau Username
              </label>
              <div className="relative flex items-center bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-850 focus-within:border-blue-500/80 rounded-xl transition-all shadow-2xs">
                <User className="w-4 h-4 text-slate-400 absolute left-4 shrink-0 pointer-events-none" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: admin.pusat@sik.go.id"
                  required
                  className="w-full bg-transparent border-none outline-none pl-12 pr-4 py-3 text-xs font-semibold text-slate-850 dark:text-slate-100 placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block"
              >
                Kata Sandi
              </label>
              <div className="relative flex items-center bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-850 focus-within:border-blue-500/80 rounded-xl transition-all shadow-2xs">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 shrink-0 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi anda"
                  required
                  className="w-full bg-transparent border-none outline-none pl-12 pr-12 py-3 text-xs font-semibold text-slate-850 dark:text-slate-100 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center gap-2 py-1">
              <input
                id="remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded-md border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <label
                htmlFor="remember"
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-pointer"
              >
                Ingat Saya
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#005CAF] hover:bg-[#004b90] disabled:bg-blue-600/50 text-white rounded-xl py-3.5 text-xs font-bold transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-2 cursor-pointer mt-8"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <span>Masuk</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

        </div>
      </div>

    </div>
  )
}

export default LoginPage

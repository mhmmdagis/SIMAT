import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Menu, X, ChevronDown, ChevronUp } from 'lucide-react'
import NavMenu from './NavMenu'
import ThemeToggle from './ThemeToggle'
import { getRoutePath } from '../lib/tenant'
import { useTheme } from '../hooks/useTheme'

const Navbar = ({ region }) => {
  const navigate = useNavigate()
  const { themeDark, toggleTheme } = useTheme()
  const [isScrolled, setIsScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [expandedCategory, setExpandedCategory] = useState(null)
  const navRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const onDoc = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const isDesa = region?.type === 'desa'
  const isKelurahan = region?.name?.toLowerCase().includes('kelurahan')
  const brandCategory = isDesa
    ? isKelurahan
      ? 'SISTEM INFORMASI KELURAHAN'
      : 'SISTEM INFORMASI DESA'
    : 'SISTEM INFORMASI KECAMATAN'
  const brandName = isDesa
    ? isKelurahan
      ? (region?.name || '').replace(/kelurahan/i, '').trim()
      : (region?.name || '').replace(/desa/i, '').trim()
    : region?.name?.replace(/kecamatan/i, '').trim() || 'Cibeureum'

  const submitSearch = (e) => {
    e.preventDefault()
    const q = searchQ.trim()
    if (q) navigate(getRoutePath(`/news?q=${encodeURIComponent(q)}`))
    else navigate(getRoutePath('/news'))
    setSearchOpen(false)
    setSearchQ('')
    setMobileMenuOpen(false)
  }

  const mobileMenuData = [
    {
      title: 'PROFIL',
      links: [
        { label: 'Sejarah Kecamatan', href: '/profil?tab=sejarah' },
        { label: 'Tentang Kecamatan', href: '/profil?tab=tentang' },
        { label: 'Struktur Pemerintahan', href: '/profil?tab=struktur' },
        { label: 'Lembaga Kecamatan', href: '/profil?tab=lembaga' },
      ]
    },
    {
      title: 'SARANA PRASARANA',
      links: [
        { label: 'Fasilitas Kesehatan', href: '/infrastructures?tab=Kesehatan' },
        { label: 'Fasilitas Pendidikan', href: '/infrastructures?tab=Pendidikan' },
        { label: 'Hotel & Penginapan', href: '/infrastructures?tab=Hotel' },
        { label: 'Wisata Kuliner', href: '/infrastructures?tab=Wisata Kuliner' },
        { label: 'Tempat Hiburan', href: '/infrastructures?tab=Tempat Hiburan' },
        { label: 'Fasilitas Olahraga', href: '/infrastructures?tab=Olahraga' },
      ]
    },
    {
      title: 'BERITA',
      href: '/news'
    },
    {
      title: 'LAYANAN PUBLIK',
      links: [
        { label: 'Pembuatan KTP', href: '/layanan?tab=ktp' },
        { label: 'Pembuatan Kartu Keluarga', href: '/layanan?tab=kk' },
        { label: 'Pembuatan Akta Kelahiran', href: '/layanan?tab=akta-kelahiran' },
        { label: 'Pembuatan Akta Kematian', href: '/layanan?tab=akta-kematian' },
        { label: 'Surat Pindah (PWNI)', href: '/layanan?tab=pindah' },
        { label: 'Surat Pengantar Nikah', href: '/layanan?tab=nikah' },
      ]
    },
    {
      title: 'STATISTIK',
      links: [
        { label: 'Kependudukan', href: '/statistik?tab=kependudukan' },
        { label: 'Raskin', href: '/statistik?tab=bantuan-sosial&program=raskin' },
        { label: 'Buruh Migran', href: '/statistik?tab=bantuan-sosial&program=buruh-migran' },
        { label: 'Jamkesmas', href: '/statistik?tab=kesehatan&program=jamkesmas' },
        { label: 'Gizi Buruk', href: '/statistik?tab=kesehatan&program=gizi-buruk' },
        { label: 'Kehamilan', href: '/statistik?tab=kesehatan&program=kehamilan' },
      ]
    }
  ]

  return (
    <nav
      ref={navRef}
      className={`site-navbar fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'is-scrolled bg-white shadow-md border-b border-gray-200' : 'bg-transparent border-b border-white/20 backdrop-blur-[2px]'
      }`}
    >
      <div className="w-full h-[64px] md:h-[68px] flex items-stretch">
        <Link
          to={getRoutePath('/')}
          className={`flex items-center gap-3 px-4 md:px-6 border-r shrink-0 transition-colors duration-300 ${
            isScrolled ? 'border-gray-200' : 'border-white/20'
          }`}
          onClick={() => setMobileMenuOpen(false)}
        >
          <img
            src="/Tasikmalaya-logo.png"
            alt="Logo Kecamatan"
            className="w-7 h-9 object-contain drop-shadow-md"
          />
          <div className="flex flex-col justify-center min-w-0">
            <span
              className={`text-[9px] md:text-[10px] uppercase tracking-[0.15em] font-medium mb-0.5 transition-colors duration-300 ${
                isScrolled ? 'text-gray-500' : 'text-white/70'
              }`}
            >
              {brandCategory}
            </span>
            <span
              className={`text-[14px] md:text-[17px] uppercase tracking-widest font-bold leading-none drop-shadow-sm transition-colors duration-300 truncate max-w-[140px] md:max-w-none ${
                isScrolled ? 'text-[#2196F3]' : 'text-white'
              }`}
            >
              {brandName}
            </span>
          </div>
        </Link>

        <NavMenu isScrolled={isScrolled} />

        <div className="flex items-center gap-3 md:gap-5 px-4 md:px-6 shrink-0">
          <div className="relative">
            <button
              type="button"
              aria-label="Cari berita"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((v) => !v)
                setMobileMenuOpen(false)
              }}
              className={`transition-colors cursor-pointer hover:scale-110 ${
                isScrolled ? 'text-gray-600 hover:text-gray-900' : 'text-white hover:text-gray-200'
              }`}
            >
              <Search className="w-4 h-4 md:w-[18px] md:h-[18px]" />
            </button>
            {searchOpen && (
              <form
                onSubmit={submitSearch}
                className="site-navbar__search-form absolute right-0 top-full mt-2 flex gap-2 p-2 bg-white rounded-lg shadow-lg border border-gray-200 z-[60] min-w-[240px]"
              >
                <input
                  type="search"
                  placeholder="Cari berita…"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  autoFocus
                  className="flex-1 min-w-0 border border-gray-200 rounded-md px-3 py-1.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#2196F3]/30"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#2196F3] hover:bg-[#1976D2] text-white text-sm font-medium rounded-md shrink-0"
                >
                  Cari
                </button>
              </form>
            )}
          </div>

          <ThemeToggle isScrolled={isScrolled} themeDark={themeDark} onToggle={toggleTheme} />

          {/* Burger Menu Button for Mobile/Tablet */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((v) => !v)
              setSearchOpen(false)
            }}
            className={`lg:hidden p-1 transition-colors cursor-pointer hover:scale-105 ${
              isScrolled ? 'text-gray-600 hover:text-gray-900' : 'text-white hover:text-gray-200'
            }`}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden absolute top-full left-0 w-full max-h-[calc(100vh-64px)] overflow-y-auto border-b shadow-2xl transition-all duration-300 ${
            themeDark
              ? 'bg-[#121214] text-white border-slate-800'
              : 'bg-white text-gray-800 border-gray-200'
          }`}
        >
          <div className="px-4 py-5 flex flex-col gap-1">
            {mobileMenuData.map((item, index) => {
              if (!item.links) {
                return (
                  <Link
                    key={index}
                    to={getRoutePath(item.href)}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 px-4 font-bold text-sm hover:bg-blue-50/50 dark:hover:bg-slate-800/50 rounded-xl"
                  >
                    {item.title}
                  </Link>
                )
              }

              const isExpanded = expandedCategory === index
              return (
                <div key={index} className="flex flex-col">
                  <button
                    onClick={() => setExpandedCategory(isExpanded ? null : index)}
                    className="flex items-center justify-between py-3 px-4 font-bold text-sm w-full text-left hover:bg-blue-50/50 dark:hover:bg-slate-800/50 rounded-xl"
                  >
                    {item.title}
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {isExpanded && (
                    <div className="pl-6 pr-4 py-1 flex flex-col gap-1 border-l-2 border-blue-500/20 ml-6 my-1">
                      {item.links.map((link, linkIdx) => (
                        <Link
                          key={linkIdx}
                          to={getRoutePath(link.href)}
                          onClick={() => setMobileMenuOpen(false)}
                          className="py-2.5 px-3 text-xs font-semibold rounded-lg hover:text-blue-500 hover:bg-blue-50/30 dark:hover:bg-slate-800/30 text-gray-600 dark:text-gray-300"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar

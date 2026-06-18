import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearAuth, getAuth } from '../lib/auth'
import { api } from '../lib/api'
import { getTenantSubdomain, setTenantSubdomain, TENANT_OPTIONS, getRoutePath, getPathSegmentForSubdomain } from '../lib/tenant'
import { useTheme } from '../hooks/useTheme'

function ChevronDown({ className }) {
  return (
    <svg className={className} width={24} height={24} viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d="M7 10l5 5 5-5z" />
    </svg>
  )
}

function IconSearch({ className }) {
  return (
    <svg className={className} width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path d="M15 15l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function IconSun({ className }) {
  return (
    <svg className={className} width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconMoon({ className }) {
  return (
    <svg className={className} width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BrandMark() {
  return (
    <svg width={40} height={40} viewBox="0 0 40 40" fill="none" aria-hidden className="top-nav-figma__logo-svg">
      <rect width={40} height={40} rx={8} fill="rgba(255,255,255,0.15)" />
      <path
        d="M20 8l10 8v14H10V16l10-8z"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="none"
        strokeLinejoin="round"
      />
      <path d="M16 22h8M16 26h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function TopNav() {
  const auth = getAuth()
  const navigate = useNavigate()
  const selectedTenant = getTenantSubdomain()
  const lockedTenant =
    auth?.user?.role === 'super_admin_kecamatan'
      ? 'kecamatan'
      : null
  const effectiveTenant = lockedTenant || selectedTenant

  const [region, setRegion] = useState(null)
  const [profileName, setProfileName] = useState('')
  const [openMenu, setOpenMenu] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const { themeDark, toggleTheme } = useTheme()
  const [isScrolled, setIsScrolled] = useState(false)

  const navRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/public/profile')
        const data = res.data.data
        if (data) {
          setRegion(data)
          setProfileName(data.name?.trim())
        }
      } catch {
        /* brand fallback below */
      }
    }
    load()
  }, [])

  useEffect(() => {
    const onDoc = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null)
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const regionTitle = profileName || TENANT_OPTIONS.find((o) => o.value === effectiveTenant)?.label || 'Wilayah'

  const onLogout = async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // ignore
    } finally {
      clearAuth()
      navigate('/login')
    }
  }

  const submitSearch = (e) => {
    e.preventDefault()
    const q = searchQ.trim()
    if (q) navigate(getRoutePath(`/news?q=${encodeURIComponent(q)}`))
    else navigate(getRoutePath('/news'))
    setSearchOpen(false)
    setSearchQ('')
  }

  const dd = (key) => ({
    isOpen: openMenu === key,
    toggle: () => setOpenMenu((m) => (m === key ? null : key)),
  })

  const profil = dd('profil')
  const sarana = dd('sarana')
  const layanan = dd('layanan')
  const statistik = dd('statistik')

  return (
    <header className={`top-nav-figma ${isScrolled ? 'is-scrolled' : ''}`} ref={navRef}>
      <div className="top-nav-figma__row">
        <Link to={getRoutePath('/')} className="top-nav-figma__brand" aria-label="Beranda">
          <BrandMark />
          <div className="top-nav-figma__brand-text">
            <span className="top-nav-figma__eyebrow">
              {region?.type === 'desa'
                ? (region?.name?.toLowerCase().includes('kelurahan') ? 'SISTEM INFORMASI KELURAHAN' : 'SISTEM INFORMASI DESA')
                : 'SISTEM INFORMASI KECAMATAN'}
            </span>
            <span className="top-nav-figma__title">{regionTitle.toUpperCase()}</span>
          </div>
        </Link>

        <nav className="top-nav-figma__center" aria-label="Menu utama">
          <div className="top-nav-figma__dd">
            <button
              type="button"
              className="top-nav-figma__nav-trigger"
              aria-expanded={profil.isOpen}
              aria-haspopup="true"
              onClick={profil.toggle}
            >
              PROFIL
              <ChevronDown className="top-nav-figma__chevron" />
            </button>
            {profil.isOpen && (
              <div className="top-nav-figma__panel" role="menu">
                <Link to={getRoutePath('/')} role="menuitem" onClick={() => setOpenMenu(null)}>
                  Beranda
                </Link>
                <Link to={getRoutePath('/profil?tab=sejarah')} role="menuitem" onClick={() => setOpenMenu(null)}>
                  Sejarah &amp; profil
                </Link>
                <Link to={getRoutePath('/profil?tab=struktur')} role="menuitem" onClick={() => setOpenMenu(null)}>
                  Struktur pemerintahan
                </Link>
                {auth?.user?.role === 'super_admin_kecamatan' && (
                  <Link to="/kecamatan" role="menuitem" onClick={() => setOpenMenu(null)}>
                    Rekap kecamatan
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="top-nav-figma__dd">
            <button
              type="button"
              className="top-nav-figma__nav-trigger"
              aria-expanded={sarana.isOpen}
              aria-haspopup="true"
              onClick={sarana.toggle}
            >
              SARANA PRASARANA
              <ChevronDown className="top-nav-figma__chevron" />
            </button>
            {sarana.isOpen && (
              <div className="top-nav-figma__panel" role="menu">
                <Link to={getRoutePath('/infrastructures')} role="menuitem" onClick={() => setOpenMenu(null)}>
                  Daftar sarana &amp; prasarana
                </Link>
              </div>
            )}
          </div>

          <Link to={getRoutePath('/news')} className="top-nav-figma__nav-link">
            BERITA
          </Link>

          <div className="top-nav-figma__dd">
            <button
              type="button"
              className="top-nav-figma__nav-trigger"
              aria-expanded={layanan.isOpen}
              aria-haspopup="true"
              onClick={layanan.toggle}
            >
              LAYANAN PUBLIK
              <ChevronDown className="top-nav-figma__chevron" />
            </button>
            {layanan.isOpen && (
              <div className="top-nav-figma__panel" role="menu">
                <Link to={getRoutePath('/layanan')} role="menuitem" onClick={() => setOpenMenu(null)}>
                  Layanan administrasi
                </Link>
                <Link to={getRoutePath('/potencies')} role="menuitem" onClick={() => setOpenMenu(null)}>
                  Potensi / UMKM
                </Link>
                <a
                  href="https://www.lapor.go.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setOpenMenu(null)}
                >
                  SP4N LAPOR
                </a>
                {auth?.token ? (
                  <button type="button" role="menuitem" className="top-nav-figma__panel-btn" onClick={onLogout}>
                    Keluar
                  </button>
                ) : (
                  <Link to="/login" role="menuitem" onClick={() => setOpenMenu(null)}>
                    Login
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="top-nav-figma__dd">
            <button
              type="button"
              className="top-nav-figma__nav-trigger"
              aria-expanded={statistik.isOpen}
              aria-haspopup="true"
              onClick={statistik.toggle}
            >
              STATISTIK
              <ChevronDown className="top-nav-figma__chevron" />
            </button>
            {statistik.isOpen && (
              <div className="top-nav-figma__panel" role="menu">
                <Link to={getRoutePath('/statistik?tab=kependudukan')} role="menuitem" onClick={() => setOpenMenu(null)}>
                  Kependudukan
                </Link>
                <Link to={getRoutePath('/statistik?tab=bantuan-sosial&program=raskin')} role="menuitem" onClick={() => setOpenMenu(null)}>
                  Bantuan sosial
                </Link>
                <Link to={getRoutePath('/statistik?tab=kesehatan&program=jamkesmas')} role="menuitem" onClick={() => setOpenMenu(null)}>
                  Kesehatan
                </Link>
              </div>
            )}
          </div>
        </nav>

        <div className="top-nav-figma__actions">
          <div className="top-nav-figma__search-wrap">
            <button
              type="button"
              className="top-nav-figma__icon-btn"
              aria-label="Cari berita"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((v) => !v)
                setOpenMenu(null)
              }}
            >
              <IconSearch />
            </button>
            {searchOpen && (
              <form className="top-nav-figma__search-form" onSubmit={submitSearch}>
                <input
                  type="search"
                  placeholder="Cari berita…"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  autoFocus
                  aria-label="Kata kunci berita"
                />
                <button type="submit" className="top-nav-figma__search-submit">
                  Cari
                </button>
              </form>
            )}
          </div>

          <div className="top-nav-figma__theme" aria-label="Tema tampilan">
            <IconSun className="top-nav-figma__theme-icon" />
            <button
              type="button"
              className="top-nav-figma__theme-toggle"
              onClick={toggleTheme}
              aria-pressed={themeDark}
              title={themeDark ? 'Mode terang' : 'Mode gelap'}
            >
              <span className={`top-nav-figma__theme-knob ${themeDark ? 'is-dark' : ''}`} />
              <IconMoon className="top-nav-figma__theme-moon" />
            </button>
          </div>

          <label className="top-nav-figma__tenant">
            <span className="visually-hidden">Wilayah (tenant)</span>
            <select
              value={effectiveTenant}
              disabled={Boolean(lockedTenant)}
              onChange={(event) => {
                const targetSub = event.target.value
                setTenantSubdomain(targetSub)
                const segment = getPathSegmentForSubdomain(targetSub)
                window.location.href = window.location.origin + '/' + segment
              }}
            >
              {TENANT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </header>
  )
}

export default TopNav

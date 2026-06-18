const TENANT_KEY = 'kp_tenant_subdomain'

export const TENANT_OPTIONS = [
  { value: 'ciakar', label: 'Kelurahan Ciakar' },
  { value: 'desa-a', label: 'Desa A' },
  { value: 'desa-b', label: 'Desa B' },
  { value: 'kecamatan', label: 'Kecamatan' },
]

export function getPathSegmentForSubdomain(subdomain) {
  if (!subdomain || subdomain === 'kecamatan') return ''
  if (subdomain.startsWith('desa-')) return subdomain
  return `desa-${subdomain}`
}

export function getSubdomainFromPathSegment(segment) {
  if (!segment) return 'kecamatan'
  if (segment === 'desa-a') return 'desa-a'
  if (segment === 'desa-b') return 'desa-b'
  if (segment === 'desa-ciakar') return 'ciakar'
  if (segment.startsWith('desa-')) {
    return segment.substring(5)
  }
  return 'kecamatan'
}

export function getRoutePath(path) {
  const subdomain = getTenantSubdomain()
  if (subdomain === 'kecamatan') {
    return path
  }
  const prefix = getPathSegmentForSubdomain(subdomain)
  if (!prefix) return path

  const cleanPath = path.startsWith('/') ? path.substring(1) : path

  if (cleanPath.startsWith(prefix)) {
    return `/${cleanPath}`
  }

  return `/${prefix}${cleanPath ? '/' + cleanPath : ''}`
}

export function getTenantSubdomain() {
  // 1. Deteksi otomatis dari path URL browser (misal /desa-ciakar atau /desa-a)
  const pathname = window.location.pathname
  if (pathname.startsWith('/desa-')) {
    const parts = pathname.split('/')
    const segment = parts[1] // e.g. "desa-ciakar" atau "desa-a"
    if (segment) {
      return getSubdomainFromPathSegment(segment)
    }
  }

  // 2. Deteksi otomatis dari alamat URL browser (hostname)
  const hostname = window.location.hostname
  const parts = hostname.split('.')

  // Kasus Lokal: misal "ciakar.localhost" (parts: ['ciakar', 'localhost'])
  if (parts.length > 1 && parts[parts.length - 1] === 'localhost') {
    const sub = parts[0]
    if (sub !== 'localhost' && sub !== 'www') {
      return sub
    }
  }

  // Kasus Produksi / Custom Domain: misal "ciakar.cibeureum.go.id" (parts: ['ciakar', 'cibeureum', 'go', 'id'])
  if (parts.length >= 3) {
    const sub = parts[0]
    if (sub !== 'www') {
      return sub
    }
  }

  // 3. Prioritaskan subdomain berdasarkan sesi user jika sudah login (sebagai fallback dari URL)
  const rawAuth = localStorage.getItem('kp_auth')
  if (rawAuth) {
    try {
      const authData = JSON.parse(rawAuth)
      const user = authData?.user
      if (user?.role === 'super_admin_kecamatan') {
        return 'kecamatan'
      }
    } catch {
      // ignore
    }
  }

  // 4. Fallback ke localStorage atau default jika diakses tanpa subdomain (contoh: "localhost:5173")
  return localStorage.getItem(TENANT_KEY) || 'kecamatan'
}

export function setTenantSubdomain(value) {
  localStorage.setItem(TENANT_KEY, value)
}

export function syncTenantFromUser(user) {
  if (!user) return

  if (user.role === 'super_admin_kecamatan') {
    setTenantSubdomain('kecamatan')
    return
  }
}

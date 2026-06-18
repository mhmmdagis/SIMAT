import { setTenantSubdomain } from './tenant'

const AUTH_STORAGE_KEY = 'kp_auth'

export function saveAuth(data) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data))
}

export function getAuth() {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  // Reset tenant ke kecamatan agar tidak ada "sisa" subdomain desa
  // dari sesi login sebelumnya saat user buka halaman tanpa login
  setTenantSubdomain('kecamatan')
}

export function updateAuthUser(user) {
  const current = getAuth()
  if (!current) return

  saveAuth({
    ...current,
    user,
  })
}

/**
 * Storage URL resolver for the multihost village system.
 *
 * During development, Laravel's APP_URL may differ from the actual
 * artisan serve address. This utility normalises any stored path or
 * URL so images always load correctly from the running API server.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api/v1'

// Derive the server root (strip /api/v1 suffix)
export const STORAGE_ROOT = API_BASE.replace(/\/api\/v1\/?$/, '')

/**
 * Given a src string (absolute URL, relative path, or storage path),
 * returns a fully-qualified URL pointing to the correct server.
 *
 * Examples:
 *   "http://localhost/storage/leaders/abc.jpg"  → "http://127.0.0.1:8000/storage/leaders/abc.jpg"
 *   "storage/leaders/abc.jpg"                   → "http://127.0.0.1:8000/storage/leaders/abc.jpg"
 *   "/storage/leaders/abc.jpg"                  → "http://127.0.0.1:8000/storage/leaders/abc.jpg"
 *   "https://picsum.photos/..."                 → unchanged (external CDN)
 */
export function resolveStorageUrl(src) {
  if (!src || typeof src !== 'string') return ''

  // External URLs that are NOT localhost-based — use as-is
  if (src.startsWith('https://') && !src.includes('localhost')) return src
  if (src.startsWith('http://') && !src.includes('localhost') && !src.match(/^http:\/\/127\.0\.0\.1(?::80)?\//)) {
    return src
  }

  // Fix localhost or 127.0.0.1:80 storage paths generated when APP_URL=http://localhost
  if (src.startsWith('http://localhost/storage/') || src.startsWith('http://127.0.0.1:80/storage/') || src.startsWith('http://127.0.0.1/storage/')) {
    const path = src.replace(/^https?:\/\/[^/]+/, '')
    return `${STORAGE_ROOT}${path}`
  }

  // Fix wrong port e.g. http://127.0.0.1:8000/storage/ → already correct
  if (src.startsWith(`${STORAGE_ROOT}/storage/`)) return src

  // Relative path
  if (src.startsWith('/storage/')) return `${STORAGE_ROOT}${src}`
  if (src.startsWith('storage/')) return `${STORAGE_ROOT}/${src}`

  // Fallback: return as-is
  return src
}

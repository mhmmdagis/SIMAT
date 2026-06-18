export function stripHtml(html) {
  if (!html) return ''
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function newsExcerpt(content, maxLength = 140) {
  const text = stripHtml(content)
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength).trim()}…`
}

export function formatNewsDate(value) {
  if (!value) return '—'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(value))
  } catch {
    return '—'
  }
}

export function formatNewsDateShort(value) {
  if (!value) return '—'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value))
  } catch {
    return '—'
  }
}

export const REGION_LABELS = {
  desa_a: 'Desa A',
  desa_b: 'Desa B',
  kel_ciakar: 'Kelurahan Ciakar',
  kec_main: 'Kecamatan',
}

export function regionDisplayName(regionId) {
  return REGION_LABELS[regionId] || 'Wilayah'
}

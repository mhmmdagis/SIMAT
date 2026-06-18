import { api } from './api'

let cachedRegionsPromise = null

export function getCachedRegions() {
  if (!cachedRegionsPromise) {
    cachedRegionsPromise = api.get('/kecamatan/regions')
      .then(res => res.data.data ?? [])
      .catch(() => [])
  }
  return cachedRegionsPromise
}

export function clearRegionsCache() {
  cachedRegionsPromise = null
}

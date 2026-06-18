import { useEffect, useState } from 'react'
import { api } from '../lib/api'
 
const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan',
}

let cachedRegion = null
let cachedPromise = null
 
export function useRegionProfile() {
  const [region, setRegion] = useState(cachedRegion || defaultRegion)
  const [loading, setLoading] = useState(!cachedRegion)
 
  useEffect(() => {
    if (cachedRegion) {
      setLoading(false)
      return
    }
 
    const load = async () => {
      if (!cachedPromise) {
        cachedPromise = api.get('/public/profile')
          .then(res => {
            if (res.data?.data) {
              cachedRegion = res.data.data
            }
            return cachedRegion
          })
          .catch(() => {
            cachedRegion = defaultRegion
            return defaultRegion
          })
      }
 
      const data = await cachedPromise
      setRegion(data)
      setLoading(false)
    }
    load()
  }, [])
 
  return { region, loading }
}

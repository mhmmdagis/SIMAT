import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Eye, Calendar, Share2 } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import NewsCard from '../components/NewsCard'
import { api } from '../lib/api'
import { formatNewsDate, regionDisplayName, stripHtml } from '../lib/newsUtils'
import { getRegionThemeClasses } from '../lib/regionTheme'
import { resolveStorageUrl } from '../lib/storage'
import { getRoutePath } from '../lib/tenant'

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan',
}

export default function PublicNewsDetailPage() {
  const { id } = useParams()
  const [region, setRegion] = useState(defaultRegion)
  const [item, setItem] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const isDesa = region?.type === 'desa'

  const {
    bgPrimaryClass,
    textPrimaryClass,
    borderTopPrimaryClass,
    borderRightPrimaryClass,
    borderBottomPrimaryLightClass,
    borderLeftPrimaryClass,
  } = getRegionThemeClasses()

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const [profileRes, detailRes, listRes] = await Promise.all([
          api.get('/public/profile'),
          api.get(`/public/news/${id}`),
          api.get('/public/news?per_page=20&sort_by=created_at&sort_order=desc'),
        ])
        if (profileRes.data?.data) setRegion(profileRes.data.data)
        setItem(detailRes.data?.data ?? null)
        const all = listRes.data?.data?.items ?? []
        setRelated(all.filter((n) => String(n.id) !== String(id)).slice(0, 3))
      } catch (err) {
        setError(err?.response?.data?.message ?? 'Gagal memuat detail berita.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div
            className={`w-12 h-12 rounded-full border-4 ${borderTopPrimaryClass} ${borderRightPrimaryClass} ${borderBottomPrimaryLightClass} ${borderLeftPrimaryClass} animate-spin`}
          />
          <p className="text-gray-500 text-sm font-semibold tracking-wide animate-pulse">
            MEMUAT ARTIKEL...
          </p>
        </div>
      </div>
    )
  }

  const thumbnail = item?.thumbnail
    ? resolveStorageUrl(item.thumbnail)
    : 'https://images.unsplash.com/photo-1504711434966-e33886168f5c?auto=format&fit=crop&w=1200&q=80'

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar region={region} />

      {/* Hero Header dengan Warna Primary */}
      <div className={`${bgPrimaryClass} text-white py-16 md:py-24 px-4`}>
        <div className="max-w-4xl mx-auto">
          <Link
            to={getRoutePath('/news')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white mb-6 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Kembali ke daftar berita
          </Link>
          <h1 className="text-2xl md:text-4xl font-bold font-serif leading-tight max-w-3xl">
            {item?.title || 'Berita'}
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-6 py-12 pb-16 flex-1 w-full">
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm">{error}</div>
        )}

        {item && !error && (
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="aspect-[21/9] md:aspect-[2/1] bg-gray-100 overflow-hidden">
                <img src={thumbnail} alt={item.title} className="w-full h-full object-cover" />
              </div>

              <div className="p-6 md:p-10">
                <div className="flex flex-wrap items-center gap-3 text-[12px] text-gray-500 mb-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold text-white ${bgPrimaryClass}`}>
                    {regionDisplayName(item.region_id)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatNewsDate(item.created_at)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    {Number(item.visitor || 0).toLocaleString('id-ID')} kali dibaca
                  </span>
                </div>

                <div className="text-[15px] md:text-base text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {stripHtml(item.content)}
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-gray-400">Bagikan informasi ini kepada warga lainnya.</p>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                    onClick={() => navigator.clipboard?.writeText(window.location.href)}
                  >
                    <Share2 className="w-4 h-4" />
                    Salin Tautan
                  </button>
                </div>
              </div>
            </div>

            {related.length > 0 && (
              <div className="mt-12">
                <h2 className="text-xl font-bold text-gray-900 font-serif mb-5">Berita Lainnya</h2>
                <div className="flex flex-col gap-4">
                  {related.map((rel) => (
                    <NewsCard
                      key={rel.id}
                      item={rel}
                      variant="list"
                      isDesa={isDesa}
                      textPrimaryClass={textPrimaryClass}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.article>
        )}
      </div>

      <Footer region={region} />
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Newspaper, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import NewsCard from '../components/NewsCard'
import AgendaCard from '../components/AgendaCard'
import { api } from '../lib/api'
import { stripHtml } from '../lib/newsUtils'
import { getRegionThemeClasses } from '../lib/regionTheme'

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan',
}

const TABS = [
  { id: 'terbaru', label: 'Berita Terbaru', type: 'news' },
  { id: 'populer', label: 'Berita Terpopuler', type: 'news' },
  { id: 'agenda', label: 'Agenda Kecamatan', type: 'agenda' },
]

export default function PublicNewsPage() {
  const [region, setRegion] = useState(defaultRegion)
  const [newsItems, setNewsItems] = useState([])
  const [agendaItems, setAgendaItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [params, setSearchParams] = useSearchParams()

  // Determine active tab - default to 'terbaru', but support 'populer' and 'agenda'
  const tabParam = params.get('tab')
  let activeTab = 'terbaru'
  if (tabParam === 'populer' || tabParam === 'agenda') {
    activeTab = tabParam
  } else if (params.get('sort') === 'populer') {
    activeTab = 'populer'
  }
  
  const queryRaw = params.get('q') || ''
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1)
  const perPage = 9

  const isDesa = region?.type === 'desa'
  const isKelurahan = region?.name?.toLowerCase().includes('kelurahan')
  const {
    bgPrimaryClass,
    textPrimaryClass,
    borderBottomPrimaryClass,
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
        const requests = [
          api.get('/public/profile'),
          api.get('/public/news?per_page=50&sort_by=created_at&sort_order=desc'),
          api.get('/public/agenda?per_page=50&sort_by=start_date&sort_order=desc'),
        ]
        const [profileRes, newsRes, agendaRes] = await Promise.all(requests)
        if (profileRes.data?.data) setRegion(profileRes.data.data)
        setNewsItems(newsRes.data?.data?.items ?? [])
        setAgendaItems(agendaRes.data?.data?.items ?? [])
      } catch (err) {
        setError(err?.response?.data?.message ?? 'Gagal memuat data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    setSearchInput(queryRaw)
  }, [queryRaw])

  // Process news items
  const processedNews = useMemo(() => {
    let list = [...newsItems]

    if (queryRaw.trim()) {
      const q = queryRaw.trim().toLowerCase()
      list = list.filter((item) => {
        const title = (item.title || '').toLowerCase()
        const body = stripHtml(item.content || '').toLowerCase()
        return title.includes(q) || body.includes(q)
      })
    }

    if (activeTab === 'populer') {
      list.sort((a, b) => Number(b.visitor || 0) - Number(a.visitor || 0))
    } else {
      list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    }

    return list
  }, [newsItems, queryRaw, activeTab])

  // Process agenda items
  const processedAgenda = useMemo(() => {
    let list = [...agendaItems]

    if (queryRaw.trim()) {
      const q = queryRaw.trim().toLowerCase()
      list = list.filter((item) => {
        const title = (item.title || '').toLowerCase()
        const description = (item.description || '').toLowerCase()
        return title.includes(q) || description.includes(q)
      })
    }

    // Sort by start_date (upcoming first)
    list.sort((a, b) => new Date(a.start_date || 0) - new Date(b.start_date || 0))
    return list
  }, [agendaItems, queryRaw])

  // Determine which items to display based on active tab
  const processedItems = activeTab === 'agenda' ? processedAgenda : processedNews
  const totalPages = Math.max(1, Math.ceil(processedItems.length / perPage))
  const safePage = Math.min(page, totalPages)
  const paged = processedItems.slice((safePage - 1) * perPage, safePage * perPage)
  const featured = safePage === 1 && !queryRaw.trim() ? paged[0] : null
  const listItems = featured ? paged.slice(1) : paged

  const setTab = (tabId) => {
    const next = new URLSearchParams(params)
    next.set('tab', tabId)
    next.delete('sort')
    next.delete('page')
    setSearchParams(next)
  }

  const runSearch = () => {
    const next = new URLSearchParams(params)
    if (searchInput.trim()) next.set('q', searchInput.trim())
    else next.delete('q')
    next.delete('page')
    setSearchParams(next)
  }

  const goPage = (p) => {
    const next = new URLSearchParams(params)
    next.set('page', String(p))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const displayTitlePrefix = isDesa
    ? isKelurahan
      ? 'Berita Kelurahan'
      : 'Berita Desa'
    : 'Berita Kecamatan'
  const displayTitleName = isDesa
    ? (isKelurahan
        ? (region?.name || '').replace(/kelurahan/i, '').trim()
        : (region?.name || '').replace(/desa/i, '').trim())
    : 'Cibeureum'

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div
            className={`w-12 h-12 rounded-full border-4 ${borderTopPrimaryClass} ${borderRightPrimaryClass} ${borderBottomPrimaryLightClass} ${borderLeftPrimaryClass} animate-spin`}
          />
          <p className="text-gray-500 text-sm font-semibold tracking-wide animate-pulse">
            MEMUAT DATA...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar region={region} />

      <div className={`relative ${bgPrimaryClass} pt-28 pb-32 px-4 md:px-8 overflow-hidden`}>
        <div className="absolute inset-0 bg-black/5 pointer-events-none" />
        <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30" />
        <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30" />
        <div className="max-w-5xl mx-auto text-center text-white relative z-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 font-serif leading-tight drop-shadow-sm">
            {displayTitlePrefix} {displayTitleName}
            <br />
            Tasikmalaya
          </h1>
          <p className="text-sm md:text-base text-white/90 max-w-xl mx-auto font-light tracking-wide">
            Kabar terbaru, kegiatan, dan informasi resmi seputar {region?.name || 'wilayah'}.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-6 -mt-12 relative z-20 w-full mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-4 md:p-5 space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && runSearch()}
                placeholder={activeTab === 'agenda' ? 'Cari judul atau deskripsi agenda...' : 'Cari judul atau isi berita...'}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2196F3]/20 focus:border-[#2196F3]"
              />
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={runSearch}
              className="px-5 py-2.5 bg-[#2196F3] hover:bg-[#1976D2] text-white text-[13px] font-semibold rounded-lg shrink-0"
            >
              Cari
            </motion.button>
          </div>

          <div className="flex border-b border-gray-100 overflow-x-auto">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTab(tab.id)}
                  className={`pb-3 px-2 sm:px-4 text-center text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${
                    isActive
                      ? `${textPrimaryClass} ${borderBottomPrimaryClass}`
                      : 'text-gray-400 border-transparent hover:text-gray-600'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-6 pb-20 flex-1 w-full">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-10">
          <div className="mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 font-serif">
              {activeTab === 'populer' ? 'Berita Terpopuler' : activeTab === 'agenda' ? 'Agenda Kecamatan' : 'Berita Terbaru'}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {queryRaw.trim() ? (
                <>
                  Hasil pencarian &ldquo;{queryRaw.trim()}&rdquo; — {processedItems.length} {activeTab === 'agenda' ? 'agenda' : 'berita'}
                </>
              ) : (
                <>Menampilkan {processedItems.length} {activeTab === 'agenda' ? 'agenda' : 'berita'} dari {region?.name || 'wilayah'}</>
              )}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm mb-6">{error}</div>
          )}

          {!error && processedItems.length === 0 && (
            <div className="py-16 text-center text-gray-500">
              {activeTab === 'agenda' ? (
                <>
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p className="font-medium">Belum ada agenda untuk ditampilkan.</p>
                </>
              ) : (
                <>
                  <Newspaper className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p className="font-medium">Belum ada berita untuk ditampilkan.</p>
                </>
              )}
            </div>
          )}

          {!error && processedItems.length > 0 && (
            <motion.div
              key={`${activeTab}-${queryRaw}-${safePage}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-8"
            >
              {activeTab === 'agenda' ? (
                // Agenda display
                <>
                  {featured && (
                    <AgendaCard item={featured} featured onDetailClick={() => {}} />
                  )}
                  {listItems.length > 0 && (
                    <>
                      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {listItems.map((item) => (
                          <AgendaCard key={item.id} agenda={item} onDetailClick={() => {}} />
                        ))}
                      </div>
                      <div className="md:hidden flex flex-col gap-4">
                        {listItems.map((item) => (
                          <AgendaCard key={item.id} agenda={item} onDetailClick={() => {}} featured />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                // News display
                <>
                  {featured && (
                    <NewsCard item={featured} variant="featured" isDesa={isDesa} textPrimaryClass={textPrimaryClass} />
                  )}
                  {listItems.length > 0 && (
                    <>
                      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {listItems.map((item) => (
                          <NewsCard
                            key={item.id}
                            item={item}
                            variant="grid"
                            isDesa={isDesa}
                            textPrimaryClass={textPrimaryClass}
                          />
                        ))}
                      </div>
                      <div className="md:hidden flex flex-col gap-4">
                        {listItems.map((item) => (
                          <NewsCard
                            key={item.id}
                            item={item}
                            variant="list"
                            isDesa={isDesa}
                            textPrimaryClass={textPrimaryClass}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}

              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-gray-100 text-[13px] text-gray-500">
                  <span>
                    Halaman {safePage} dari {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => goPage(safePage - 1)}
                      className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => goPage(safePage + 1)}
                      className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      <Footer region={region} />
    </div>
  )
}

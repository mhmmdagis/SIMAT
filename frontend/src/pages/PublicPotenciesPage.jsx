import { useEffect, useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Store, MapPin, ArrowRight, Sparkles, AlertCircle } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { api } from '../lib/api'
import { getRegionThemeClasses } from '../lib/regionTheme'
import { resolveStorageUrl } from '../lib/storage'
import { getAuth } from '../lib/auth'
import { getRoutePath } from '../lib/tenant'

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan',
}

// Fallback high-fidelity mockup items for potencies when database has none
const fallbackPotencies = [
  {
    id: 'fb-potency-1',
    name: 'Sentra Keripik Singkong',
    description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
    thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-2',
    name: 'Sentra Keripik Singkong',
    description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
    thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-3',
    name: 'Sentra Keripik Singkong',
    description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
    thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-4',
    name: 'Sentra Batik Tradisional',
    description: 'Sentra kerajinan batik tulis dan cap tradisional dengan motif khas Priangan Timur yang dikembangkan secara turun-temurun oleh pengrajin lokal.',
    thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-5',
    name: 'Sentra Batik Tradisional',
    description: 'Sentra kerajinan batik tulis dan cap tradisional dengan motif khas Priangan Timur yang dikembangkan secara turun-temurun oleh pengrajin lokal.',
    thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_d', name: 'Kelurahan D', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-6',
    name: 'Budidaya Madu Lanceng',
    description: 'Produksi madu murni berkualitas tinggi dari budidaya lebah trigona (lanceng) yang dikelola oleh kelompok tani hutan kemasyarakatan.',
    thumbnail: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-7',
    name: 'Budidaya Madu Lanceng',
    description: 'Produksi madu murni berkualitas tinggi dari budidaya lebah trigona (lanceng) yang dikelola oleh kelompok tani hutan kemasyarakatan.',
    thumbnail: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_e', name: 'Kelurahan E', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-8',
    name: 'Pengolahan Kopi Robusta',
    description: 'Pengolahan biji kopi pilihan jenis robusta dari kebun dataran tinggi di lereng pegunungan dengan citarasa yang kuat dan aroma khas.',
    thumbnail: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-9',
    name: 'Pengolahan Kopi Robusta',
    description: 'Pengolahan biji kopi pilihan jenis robusta dari kebun dataran tinggi di lereng pegunungan dengan citarasa yang kuat dan aroma khas.',
    thumbnail: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_d', name: 'Kelurahan D', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-10',
    name: 'Kerajinan Anyaman Mendong',
    description: 'Kerajinan anyaman mendong tradisional khas daerah yang diproduksi secara mandiri oleh pengrajin lokal untuk dikirim ke pasar domestik maupun ekspor.',
    thumbnail: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_e', name: 'Kelurahan E', type: 'kelurahan' }
  }
]

export default function PublicPotenciesPage() {
  const [region, setRegion] = useState(defaultRegion)
  const [items, setItems] = useState([])
  const [regions, setRegions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  
  const [searchParams, setSearchParams] = useSearchParams()
  const activeRegionId = searchParams.get('region') || 'all'
  const searchQuery = searchParams.get('q') || ''

  const auth = getAuth()
  const userRole = auth?.user?.role
  const showAdminLink = userRole === 'super_admin_kecamatan'

  const isDesa = region?.type === 'desa'
  const isKelurahan = region?.name?.toLowerCase().includes('kelurahan')

  const {
    bgPrimaryClass,
    textPrimaryClass,
    borderPrimaryClass,
    borderBottomPrimaryClass,
    borderTopPrimaryClass,
    borderRightPrimaryClass,
    borderBottomPrimaryLightClass,
    borderLeftPrimaryClass,
  } = getRegionThemeClasses()

  // SEO Setup
  useEffect(() => {
    const titleName = isDesa
      ? region.name
      : (region.name || 'Kecamatan Cibeureum')
    document.title = `Potensi Wilayah - ${titleName} Tasikmalaya`
  }, [region, isDesa])

  // Load Data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      setError('')
      try {
        const [profileRes, potenciesRes] = await Promise.all([
          api.get('/public/profile'),
          api.get('/public/potencies?per_page=50')
        ])

        if (profileRes.data?.data) {
          setRegion(profileRes.data.data)
        }

        if (potenciesRes.data?.data?.items) {
          setItems(potenciesRes.data.data.items)
        }

        // Fetch subregions for filter dropdown/tabs if kecamatan
        if (profileRes.data?.data?.type === 'kecamatan') {
          try {
            const regionsRes = await api.get('/public/regions')
            if (regionsRes.data?.data) {
              setRegions(regionsRes.data.data)
            }
          } catch (regErr) {
            console.error('Gagal mengambil daftar wilayah desa:', regErr)
            // Fallback static regions
            setRegions([
              { id: 'kel_ciakar', name: 'Kelurahan Ciakar' },
              { id: 'desa_a', name: 'Desa A' },
              { id: 'desa_b', name: 'Desa B' }
            ])
          }
        }
      } catch (err) {
        console.error('Failed to fetch public potencies:', err)
        setError(err?.response?.data?.message ?? 'Gagal memuat potensi wilayah.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Sync search input with URL search query
  useEffect(() => {
    setSearchInput(searchQuery)
  }, [searchQuery])

  // Run Keyword Search
  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const next = new URLSearchParams(searchParams)
    if (searchInput.trim()) {
      next.set('q', searchInput.trim())
    } else {
      next.delete('q')
    }
    next.delete('page')
    setSearchParams(next)
  }

  // Handle Region Filtering (Tabs)
  const handleRegionSelect = (regId) => {
    const next = new URLSearchParams(searchParams)
    if (regId !== 'all') {
      next.set('region', regId)
    } else {
      next.delete('region')
    }
    next.delete('page')
    setSearchParams(next)
  }

  // Determine display items: use API items if any, else use fallbacks
  const actualItems = items.length > 0 ? items : fallbackPotencies

  // Filter items client-side for smoother UX
  const filteredItems = useMemo(() => {
    let list = [...actualItems]

    // 1. Filter by keyword
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      list = list.filter((item) => {
        const name = (item.name || '').toLowerCase()
        const desc = (item.description || '').toLowerCase()
        return name.includes(q) || desc.includes(q)
      })
    }

    // 2. Filter by village/region
    if (region?.type === 'kecamatan' && activeRegionId !== 'all') {
      list = list.filter((item) => String(item.region_id || item.region?.id) === activeRegionId)
    }

    return list
  }, [actualItems, searchQuery, activeRegionId, region])

  // UI Page Titles
  const displayTitlePrefix = isDesa
    ? isKelurahan
      ? 'Potensi Kelurahan'
      : 'Potensi Desa'
    : 'Potensi Kecamatan'
  const displayTitleName = isDesa
    ? (isKelurahan
        ? (region?.name || '').replace(/kelurahan/i, '').trim()
        : (region?.name || '').replace(/desa/i, '').trim())
    : 'Cibeureum'
  const displayTitle = `${displayTitlePrefix} ${displayTitleName} Tasikmalaya`
  const displaySubtitle = `Galeri potensi industri kreatif, komoditas unggulan, pariwisata, dan UMKM warga di ${(region?.name || 'Cibeureum').toLowerCase()} Tasikmalaya`

  // Animations
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 25 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', stiffness: 80, delay: 0.1 }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className={`w-12 h-12 rounded-full border-4 ${borderTopPrimaryClass} ${borderRightPrimaryClass} ${borderBottomPrimaryLightClass} ${borderLeftPrimaryClass} animate-spin`}></div>
          <p className="text-gray-500 text-sm font-semibold tracking-wide animate-pulse">MEMUAT POTENSI WILAYAH...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar region={region} />

      {/* Header Banner */}
      <div className={`relative ${bgPrimaryClass} pt-28 pb-32 px-4 md:px-8 transition-colors duration-300 overflow-hidden`}>
        <div className="absolute inset-0 bg-black/5 pointer-events-none mix-blend-overlay"></div>
        {/* Modern decorative motifs */}
        <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30"></div>
        <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30"></div>
        
        <div className="max-w-5xl mx-auto text-center text-white relative z-10">
          <span className="inline-flex items-center gap-1.5 text-[10px] md:text-xs font-semibold tracking-widest uppercase bg-white/20 px-3.5 py-1.5 rounded-full mb-4">
            <Store className="w-3.5 h-3.5" />
            Pemberdayaan Ekonomi
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mb-3 font-serif leading-tight tracking-wide drop-shadow-sm">
            {displayTitle}
          </h1>
          <p className="text-sm md:text-base text-white/95 max-w-2xl mx-auto font-light tracking-wide leading-relaxed">
            {displaySubtitle}
          </p>
        </div>

        {showAdminLink && (
          <div className="absolute inset-x-0 bottom-10 flex justify-center z-10 px-4">
            <Link
              to={adminDashboardLink}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/15 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/25 active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Kelola Data Potensi
            </Link>
          </div>
        )}
      </div>

      {/* Overlapping Filter Bar */}
      <div className="max-w-5xl mx-auto px-4 md:px-6 -mt-10 relative z-20 w-full mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xl p-4 md:p-5 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari nama potensi atau deskripsi..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2196F3]/20 focus:border-[#2196F3] text-gray-700 font-light placeholder-gray-400"
              />
            </div>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="px-6 py-2.5 bg-[#2196F3] hover:bg-[#1976D2] text-white text-sm font-semibold rounded-xl shrink-0 transition-colors shadow-sm"
            >
              Cari
            </motion.button>
          </form>

          {/* Subregion Tab Filter (Only displayed if current region is kecamatan) */}
          {region?.type === 'kecamatan' && regions.length > 0 && (
            <div className="pt-2 border-t border-gray-50">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Filter Wilayah</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleRegionSelect('all')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    activeRegionId === 'all'
                      ? 'bg-[#2196F3] text-white shadow-xs'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  Semua Wilayah
                </button>
                {regions.map((reg) => (
                  <button
                    key={reg.id}
                    onClick={() => handleRegionSelect(String(reg.id))}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      activeRegionId === String(reg.id)
                        ? 'bg-[#2196F3] text-white shadow-xs'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                    }`}
                  >
                    {reg.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="max-w-5xl mx-auto px-4 md:px-6 pb-24 flex-1 w-full">
        <div className="bg-white rounded-3xl shadow-xs border border-gray-100 p-6 md:p-10">
          
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 font-serif leading-tight">
                Potensi Unggulan Wilayah
              </h2>
              <p className="text-xs md:text-sm text-gray-500 mt-1 font-light">
                {searchQuery.trim() ? (
                  <>Hasil pencarian &ldquo;{searchQuery.trim()}&rdquo; — {filteredItems.length} potensi ditemukan</>
                ) : (
                  <>Menampilkan komoditas dan industri kreatif binaan daerah</>
                )}
              </p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-2xl text-xs mb-6 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Empty State */}
          {!error && filteredItems.length === 0 ? (
            <div className="py-16 text-center text-gray-500 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
              <Store className="w-12 h-12 mx-auto mb-4 text-gray-300 stroke-[1.5]" />
              <p className="text-base font-semibold text-gray-600 mb-1">Potensi Tidak Ditemukan</p>
              <p className="text-xs text-gray-400 max-w-sm mx-auto font-light leading-relaxed">
                Belum ada data potensi yang sesuai dengan filter atau kata kunci pencarian Anda. Silakan coba kata kunci lain.
              </p>
            </div>
          ) : (
            /* Card Grid List */
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item) => {
                  const regName = item.region?.name || 'Wilayah'
                  const displayRegName = regName.replace(/desa|kelurahan/i, '').trim()
                  const isFallback = item.id.toString().startsWith('fb-')

                  return (
                    <motion.article
                      key={item.id}
                      variants={cardVariants}
                      layout
                      className="group bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
                    >
                      {/* Image Thumbnail */}
                      <div className="aspect-video w-full overflow-hidden bg-gray-50 relative">
                        <img
                          src={resolveStorageUrl(item.thumbnail)}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                          onError={(e) => {
                            e.target.onerror = null
                            e.target.src = "https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800"
                          }}
                        />
                        {isFallback && (
                          <div className="absolute top-3 left-3 bg-amber-400/90 text-white text-[9px] font-bold px-2.5 py-0.5 rounded shadow-xs select-none flex items-center gap-1 backdrop-blur-xs">
                            <Sparkles className="w-3 h-3" />
                            CONTOH
                          </div>
                        )}
                        {/* Village Badge (only in Kecamatan level view) */}
                        {region?.type === 'kecamatan' && (
                          <div className="absolute bottom-3 left-3 bg-black/60 text-white text-[10px] font-semibold px-2.5 py-1 rounded-md backdrop-blur-md flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#2196F3]" />
                            {displayRegName}
                          </div>
                        )}
                      </div>

                      {/* Content Card Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-gray-900 text-base leading-snug mb-2 font-sans group-hover:text-[#2196F3] transition-colors line-clamp-1">
                            {item.name}
                          </h3>
                          <p className="text-xs text-gray-500 font-light leading-relaxed mb-4 line-clamp-3">
                            {item.description}
                          </p>
                        </div>

                        {/* Read More button */}
                        <div className="pt-2 border-t border-gray-50 flex items-center justify-between">
                          <span className="text-[10px] font-mono text-gray-400">
                            Slug: {item.slug}
                          </span>
                          <Link
                            to={getRoutePath(`/potencies/${item.id}`)}
                            className={`inline-flex items-center gap-1 text-xs font-bold ${textPrimaryClass} hover:opacity-85 transition-opacity`}
                          >
                            <span>Selengkapnya</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  )
                })}
              </AnimatePresence>
            </motion.div>
          )}

        </div>
      </div>

      <Footer region={region} />
    </div>
  )
}

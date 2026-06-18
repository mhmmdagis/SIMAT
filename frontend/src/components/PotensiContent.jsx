import { useEffect, useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Store, MapPin, ArrowRight, Sparkles, AlertCircle } from 'lucide-react'
import { api } from '../lib/api'
import { getRegionThemeClasses } from '../lib/regionTheme'
import { resolveStorageUrl } from '../lib/storage'
import { getRoutePath } from '../lib/tenant'
import PotensiDetailModal from './PotensiDetailModal'

// Fallback mockup items
const fallbackPotencies = [
  {
    id: 'fb-potency-1',
    name: 'Sentra Keripik Singkong',
    description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
    thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
    slug: 'sentra-keripik-singkong',
    region: { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-2',
    name: 'Sentra Keripik Singkong',
    description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
    thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
    slug: 'sentra-keripik-singkong-kel-b',
    region: { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-3',
    name: 'Sentra Keripik Singkong',
    description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
    thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
    slug: 'sentra-keripik-singkong-kel-c',
    region: { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-4',
    name: 'Sentra Batik Tradisional',
    description: 'Sentra kerajinan batik tulis dan cap tradisional dengan motif khas Priangan Timur yang dikembangkan secara turun-temurun oleh pengrajin lokal.',
    thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    slug: 'sentra-batik-tradisional',
    region: { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-5',
    name: 'Sentra Batik Tradisional',
    description: 'Sentra kerajinan batik tulis dan cap tradisional dengan motif khas Priangan Timur yang dikembangkan secara turun-temurun oleh pengrajin lokal.',
    thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    slug: 'sentra-batik-tradisional-kel-d',
    region: { id: 'kel_d', name: 'Kelurahan D', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-6',
    name: 'Budidaya Madu Lanceng',
    description: 'Produksi madu murni berkualitas tinggi dari budidaya lebah trigona (lanceng) yang dikelola oleh kelompok tani hutan kemasyarakatan.',
    thumbnail: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800',
    slug: 'budidaya-madu-lanceng',
    region: { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-7',
    name: 'Budidaya Madu Lanceng',
    description: 'Produksi madu murni berkualitas tinggi dari budidaya lebah trigona (lanceng) yang dikelola oleh kelompok tani hutan kemasyarakatan.',
    thumbnail: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800',
    slug: 'budidaya-madu-lanceng-kel-e',
    region: { id: 'kel_e', name: 'Kelurahan E', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-8',
    name: 'Pengolahan Kopi Robusta',
    description: 'Pengolahan biji kopi pilihan jenis robusta dari kebun dataran tinggi di lereng pegunungan dengan citarasa yang kuat dan aroma khas.',
    thumbnail: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800',
    slug: 'pengolahan-kopi-robusta',
    region: { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-9',
    name: 'Pengolahan Kopi Robusta',
    description: 'Pengolahan biji kopi pilihan jenis robusta dari kebun dataran tinggi di lereng pegunungan dengan citarasa yang kuat dan aroma khas.',
    thumbnail: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800',
    slug: 'pengolahan-kopi-robusta-kel-d',
    region: { id: 'kel_d', name: 'Kelurahan D', type: 'kelurahan' }
  },
  {
    id: 'fb-potency-10',
    name: 'Kerajinan Anyaman Mendong',
    description: 'Kerajinan anyaman mendong tradisional khas daerah yang diproduksi secara mandiri oleh pengrajin lokal untuk dikirim ke pasar domestik maupun ekspor.',
    thumbnail: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=800',
    slug: 'kerajinan-anyaman-mendong',
    region: { id: 'kel_e', name: 'Kelurahan E', type: 'kelurahan' }
  }
]

export default function PotensiContent({ region = null, isProfilPage = false }) {
  const [items, setItems] = useState([])
  const [regions, setRegions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedPotency, setSelectedPotency] = useState(null)
  
  const [searchParams, setSearchParams] = useSearchParams()
  const activeRegionId = searchParams.get('region') || 'all'
  const searchQuery = searchParams.get('q') || ''

  const {
    textPrimaryClass,
    borderTopPrimaryClass,
    borderRightPrimaryClass,
    borderBottomPrimaryLightClass,
    borderLeftPrimaryClass,
  } = getRegionThemeClasses()

  // Load Data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      setError('')
      try {
        const potenciesRes = await api.get('/public/potencies?per_page=50')

        if (potenciesRes.data?.data?.items) {
          setItems(potenciesRes.data.data.items)
        }

        // Fetch subregions for filter if kecamatan
        if (region?.type === 'kecamatan') {
          try {
            const regionsRes = await api.get('/public/regions')
            if (regionsRes.data?.data) {
              setRegions(regionsRes.data.data)
            }
          } catch (regErr) {
            console.error('Gagal mengambil daftar wilayah desa:', regErr)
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
  }, [region?.type])

  // Sync search input with URL
  useEffect(() => {
    setSearchInput(searchQuery)
  }, [searchQuery])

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

  const actualItems = items.length > 0 ? items : fallbackPotencies

  const filteredItems = useMemo(() => {
    let list = [...actualItems]

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      list = list.filter((item) => {
        const name = (item.name || '').toLowerCase()
        const desc = (item.description || '').toLowerCase()
        return name.includes(q) || desc.includes(q)
      })
    }

    if (region?.type === 'kecamatan' && activeRegionId !== 'all') {
      list = list.filter((item) => String(item.region_id || item.region?.id) === activeRegionId)
    }

    return list
  }, [actualItems, searchQuery, activeRegionId, region])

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
      <div className="flex flex-col items-center justify-center py-16">
        <div className={`w-10 h-10 rounded-full border-4 ${borderTopPrimaryClass} ${borderRightPrimaryClass} ${borderBottomPrimaryLightClass} ${borderLeftPrimaryClass} animate-spin mb-4`}></div>
        <p className="text-gray-500 text-sm font-semibold tracking-wide animate-pulse">MEMUAT POTENSI WILAYAH...</p>
      </div>
    )
  }

  return (
    <div className={isProfilPage ? '' : 'p-6 md:p-10'}>
      {!isProfilPage && (
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1.5 h-8 bg-blue-600 rounded-full"></div>
          <h2 className="text-2xl font-bold text-gray-900 font-serif">Potensi Wilayah</h2>
        </div>
      )}

      {/* Search and Filter */}
      <div className="mb-8 space-y-4">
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

        {/* Region Filter */}
        {region?.type === 'kecamatan' && regions.length > 0 && (
          <div>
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

      {/* Content */}
      <div>
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg md:text-xl font-bold text-gray-900 leading-tight">
              Potensi Unggulan Wilayah
            </h3>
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

        {!error && filteredItems.length === 0 ? (
          <div className="py-16 text-center text-gray-500 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
            <Store className="w-12 h-12 mx-auto mb-4 text-gray-300 stroke-[1.5]" />
            <p className="text-base font-semibold text-gray-600 mb-1">Potensi Tidak Ditemukan</p>
            <p className="text-xs text-gray-400 max-w-sm mx-auto font-light leading-relaxed">
              Belum ada data potensi yang sesuai dengan filter atau kata kunci pencarian Anda.
            </p>
          </div>
        ) : (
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
                    {/* Image */}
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
                      {region?.type === 'kecamatan' && (
                        <div className="absolute bottom-3 left-3 bg-black/60 text-white text-[10px] font-semibold px-2.5 py-1 rounded-md backdrop-blur-md flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#2196F3]" />
                          {displayRegName}
                        </div>
                      )}
                    </div>

                    {/* Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900 text-base leading-snug mb-2 font-sans group-hover:text-[#2196F3] transition-colors line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="text-xs text-gray-500 font-light leading-relaxed mb-4 line-clamp-3">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-gray-50 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-gray-400">
                          {item.slug}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedPotency(item)
                            setModalOpen(true)
                          }}
                          className={`inline-flex items-center gap-1 text-xs font-bold ${textPrimaryClass} hover:opacity-85 transition-opacity`}
                        >
                          <span>Selengkapnya</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Modal Detail Potensi */}
      <PotensiDetailModal 
        isOpen={modalOpen}
        potencyId={selectedPotency?.id}
        potency={selectedPotency}
        onClose={() => {
          setModalOpen(false)
          setSelectedPotency(null)
        }}
      />
    </div>
  )
}

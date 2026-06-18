import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, Share2, Store, Phone, Mail, Globe, Check, Sparkles } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { api } from '../lib/api'
import { getRegionThemeClasses } from '../lib/regionTheme'
import { resolveStorageUrl } from '../lib/storage'
import { getRoutePath } from '../lib/tenant'

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan',
}

// Fallback items matching PublicPotenciesPage.jsx to allow smooth demo clicks
const fallbackPotencies = {
  'fb-potency-1': {
    id: 'fb-potency-1',
    name: 'Sentra Batik Tradisional',
    description: `Sentra kerajinan batik tulis dan cap tradisional dengan motif khas Priangan Timur yang dikembangkan secara turun-temurun oleh pengrajin lokal. Batik Tradisional memiliki corak warna yang cenderung cerah dan motif flora-fauna yang melambangkan keasrian alam sekitar Jawa Barat.\n\nProduk batik ini diproduksi oleh ibu-ibu kelompok usaha bersama (KUBE) yang tersebar di wilayah kelurahan. Kain batik tulis dari sentra ini terkenal dengan kehalusan lilin malamnya dan ketahanan warnanya yang tidak mudah pudar meskipun dicuci berulang kali.\n\nPemasaran saat ini telah menjangkau berbagai wilayah di Indonesia melalui pameran produk unggulan daerah, kemitraan butik, serta platform e-commerce digital. Keberadaan sentra ini juga menjadi daya tarik wisata edukasi bagi pelajar maupun wisatawan mancanegara yang ingin belajar membatik secara langsung.`,
    thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan', email: 'kelurahan-a@tasikmalaya.go.id', telephone: '(0265) 123456', address: 'Jl. Raya Kelurahan A No. 12, Tasikmalaya' }
  },
  'fb-potency-2': {
    id: 'fb-potency-2',
    name: 'Sentra Keripik Singkong',
    description: `Produk kuliner unggulan berupa keripik singkong dengan resep tradisional tanpa pengawet yang telah dipasarkan ke berbagai kota besar di Jawa Barat. Diproses secara higienis menggunakan singkong pilihan dan rempah-rempah alami khas nusantara yang melahirkan citarasa gurih, renyah, dan lezat.\n\nSetiap harinya industri rumahan ini mampu memproduksi hingga ratusan bungkus untuk didistribusikan ke warung-warung makan, minimarket, serta sentra oleh-oleh di Tasikmalaya. Keunggulan keripik singkong ini terletak pada ketipisan irisannya dan kerenyahannya yang tahan lama meski tanpa zat pengawet buatan.\n\nDengan adanya inovasi varian rasa baru seperti keju, pedas jeruk, dan rumput laut, produk ini terus diminati oleh pasar generasi muda dan menjadi motor penggerak ekonomi kreatif ibu-ibu PKK setempat.`,
    thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan', email: 'kelurahan-b@tasikmalaya.go.id', telephone: '(0265) 654321', address: 'Pusat Dusun Melati, RT 02/01, Kelurahan B' }
  },
  'fb-potency-3': {
    id: 'fb-potency-3',
    name: 'Budidaya Madu Lanceng',
    description: `Produksi madu murni berkualitas tinggi dari budidaya lebah trigona (lanceng) yang dikelola oleh kelompok tani hutan kemasyarakatan. Berbeda dengan lebah biasa, lebah lanceng memiliki ukuran tubuh yang kecil dan tidak menyengat, serta menghasilkan madu yang bercitarasa manis keasaman dengan kandungan nutrisi yang melimpah.\n\nMadu lanceng ini dipercaya memiliki khasiat tinggi bagi kesehatan tubuh, mulai dari menjaga imunitas, meredakan peradangan, hingga menjadi suplemen diet alami. Proses pemanenan dilakukan secara berkala dan dikemas langsung ke dalam botol kaca higienis tanpa melalui proses pemanasan kimiawi untuk menjaga kemurnian enzim alaminya.\n\nKawasan budidaya lebah ini juga ditata menjadi kebun bunga ramah lingkungan yang dipenuhi berbagai tanaman bunga air mata pengantin (AMP) dan bunga matahari sebagai sumber pakan utama lebah.`,
    thumbnail: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan', email: 'kelurahan-c@tasikmalaya.go.id', telephone: '(0265) 998877', address: 'Jl. Perkebunan Raya No. 4, Kelurahan C' }
  },
  'fb-potency-4': {
    id: 'fb-potency-4',
    name: 'Pengolahan Kopi Robusta',
    description: `Pengolahan biji kopi pilihan jenis robusta dari kebun dataran tinggi di lereng pegunungan dengan citarasa yang kuat dan aroma khas. Biji kopi dipetik merah secara manual oleh petani lokal, kemudian melalui proses penjemuran alami sebelum disortir dan disangrai menggunakan mesin modern berstandar internasional.\n\nProduk akhir dipasarkan dalam bentuk biji sangrai (roasted beans) maupun kopi bubuk siap seduh dengan berbagai profil sangrai (light, medium, dan dark roast). Citarasa kopi robusta ini dicirikan dengan rasa cokelat pahit yang pekat dengan tingkat keasaman yang rendah, menjadikannya pilihan favorit bagi penikmat kopi tubruk dan bahan dasar espresso.\n\nKoperasi kopi daerah juga rutin mengadakan pelatihan barista bagi pemuda desa setempat untuk mendorong dibukanya kedai-kedai kopi lokal independen yang menyajikan produk asli daerah.`,
    thumbnail: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800',
    region: { id: 'kel_d', name: 'Kelurahan D', type: 'kelurahan', email: 'kelurahan-d@tasikmalaya.go.id', telephone: '(0265) 555666', address: 'Jl. Raya Kelurahan D No. 8, Tasikmalaya' }
  }
}

export default function PublicPotencyDetailPage() {
  const { id } = useParams()
  const [region, setRegion] = useState(defaultRegion)
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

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

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      setError('')
      try {
        // Fetch Profile
        const profileRes = await api.get('/public/profile')
        if (profileRes.data?.data) {
          setRegion(profileRes.data.data)
        }

        // Fetch Potency Details
        if (id.toString().startsWith('fb-')) {
          // Fallback static details
          if (fallbackPotencies[id]) {
            setItem(fallbackPotencies[id])
          } else {
            setError('Potensi tidak ditemukan.')
          }
        } else {
          const response = await api.get(`/public/potencies/${id}`)
          if (response.data?.data) {
            setItem(response.data.data)
          } else {
            setError('Gagal memuat detail potensi.')
          }
        }
      } catch (err) {
        console.error('Failed to load potency detail:', err)
        setError(err?.response?.data?.message ?? 'Gagal memuat detail potensi.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [id])

  // SEO Setup
  useEffect(() => {
    if (item) {
      document.title = `${item.name} - Potensi Wilayah`
    }
  }, [item])

  // Share URL copy handler
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className={`w-12 h-12 rounded-full border-4 ${borderTopPrimaryClass} ${borderRightPrimaryClass} ${borderBottomPrimaryLightClass} ${borderLeftPrimaryClass} animate-spin`}></div>
          <p className="text-gray-500 text-sm font-semibold tracking-wide animate-pulse">MEMUAT DETAIL POTENSI...</p>
        </div>
      </div>
    )
  }

  const potencyRegion = item?.region || region
  const regNameClean = (potencyRegion?.name || 'Cibeureum').replace(/desa|kelurahan/i, '').trim()
  const isFallback = item?.id?.toString().startsWith('fb-')

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar region={region} />

      {/* Hero Banner for Detail (Simpler height) */}
      <div className={`relative ${bgPrimaryClass} pt-28 pb-24 px-4 md:px-8 transition-colors duration-300 overflow-hidden`}>
        <div className="absolute inset-0 bg-black/5 pointer-events-none mix-blend-overlay"></div>
        <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full border-8 border-white/10 opacity-30"></div>
        <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full border-8 border-white/10 opacity-30"></div>
        
        <div className="max-w-5xl mx-auto text-center text-white relative z-10">
          <span className="inline-flex items-center gap-1.5 text-[9px] md:text-[10px] font-semibold tracking-widest uppercase bg-white/20 px-3 py-1 rounded-full mb-3">
            <Store className="w-3 h-3" />
            Detail Potensi Wilayah
          </span>
          <h1 className="text-2xl md:text-3xl font-bold font-serif leading-tight drop-shadow-sm line-clamp-2">
            {item?.name || 'Detail Potensi'}
          </h1>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 md:px-6 -mt-8 relative z-20 w-full mb-20">
        
        {/* Breadcrumb Row */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-gray-500 font-light">
            <Link to={getRoutePath('/')} className="hover:text-[#2196F3] transition-colors">Beranda</Link>
            <span className="text-gray-300">/</span>
            <Link to={getRoutePath('/potencies')} className="hover:text-[#2196F3] transition-colors">Potensi Wilayah</Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-800 font-medium truncate max-w-[150px] md:max-w-xs">{item?.name}</span>
          </div>

          <Link
            to={getRoutePath('/potencies')}
            className={`inline-flex items-center gap-1.5 text-xs font-bold ${textPrimaryClass} hover:opacity-85 transition-opacity`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali</span>
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-5 rounded-2xl text-xs mb-8 flex items-center gap-2 shadow-sm">
            <span>{error}</span>
          </div>
        )}

        {item && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* Left Column: Image and Main Article */}
            <div className="lg:col-span-2 space-y-6">
              <motion.article 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden p-6 md:p-8"
              >
                {/* Large Hero Image */}
                <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden mb-6 relative bg-gray-50 shadow-inner">
                  <img
                    src={resolveStorageUrl(item.thumbnail)}
                    alt={item.name}
                    className="w-full h-full object-cover"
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
                </div>

                {/* Potency Title Header */}
                <div className="border-b border-gray-100 pb-5 mb-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-900 font-sans leading-tight">
                      {item.name}
                    </h2>
                    {potencyRegion && (
                      <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-md">
                        <MapPin className="w-3.5 h-3.5 text-[#2196F3]" />
                        {potencyRegion.name}
                      </span>
                    )}
                  </div>
                </div>

                {/* Long Description Body */}
                <div className="text-gray-600 leading-relaxed text-sm md:text-[15px] space-y-5 text-justify whitespace-pre-line font-light">
                  {item.description}
                </div>
              </motion.article>
            </div>

            {/* Right Column: Sidebar */}
            <div className="space-y-6">
              
              {/* Region Profile Information Box */}
              <motion.div
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-5"
              >
                <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                  <div className={`w-10 h-10 rounded-xl bg-[#2196F3]/10 flex items-center justify-center ${textPrimaryClass}`}>
                    <MapPin className="w-5 h-5 stroke-[2]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">Asal Wilayah</h3>
                    <p className="text-xs text-gray-400 font-light">{potencyRegion?.type === 'kecamatan' ? 'Kecamatan' : 'Desa / Kelurahan'}</p>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs text-gray-600">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-md bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                      <Store className="w-3.5 h-3.5 text-gray-400" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">Nama Wilayah</p>
                      <p className="font-light mt-0.5">{potencyRegion?.name || 'Kecamatan Cibeureum'}</p>
                    </div>
                  </div>

                  {potencyRegion?.address && (
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-md bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">Alamat Kantor</p>
                        <p className="font-light mt-0.5 leading-relaxed">{potencyRegion.address}</p>
                      </div>
                    </div>
                  )}

                  {potencyRegion?.telephone && (
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-md bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">Telepon / Fax</p>
                        <p className="font-light mt-0.5">{potencyRegion.telephone}</p>
                      </div>
                    </div>
                  )}

                  {potencyRegion?.email && (
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-md bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">E-mail Resmi</p>
                        <p className="font-light mt-0.5 select-all">{potencyRegion.email}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(potencyRegion?.name + ' Tasikmalaya')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-2.5 rounded-xl font-semibold text-xs text-white ${bgPrimaryClass} hover:opacity-90 active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-sm`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Kunjungi Peta Wilayah</span>
                  </a>
                </div>
              </motion.div>

              {/* Share Box */}
              <motion.div
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.25 }}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <Share2 className="w-4 h-4 text-gray-400" />
                  <h3 className="font-bold text-gray-900 text-sm">Bagikan Informasi</h3>
                </div>
                <p className="text-xs text-gray-500 font-light leading-relaxed">
                  Bagikan informasi potensi unggulan daerah ini kepada mitra kerja, keluarga, atau jaringan bisnis Anda.
                </p>
                <button
                  onClick={handleCopyLink}
                  className={`w-full py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 active:scale-98 transition-all flex items-center justify-center gap-1.5 text-xs font-semibold ${
                    copied ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-50' : 'bg-white'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-600" />
                      <span>Tautan Berhasil Disalin</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5 text-gray-500" />
                      <span>Salin Tautan Halaman</span>
                    </>
                  )}
                </button>
              </motion.div>
              
            </div>

          </div>
        )}

      </div>

      <Footer region={region} />
    </div>
  )
}

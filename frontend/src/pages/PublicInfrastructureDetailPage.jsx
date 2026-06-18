import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { resolveStorageUrl } from '../lib/storage';
import { 
  ChevronLeft, 
  MapPin, 
  Building, 
  Compass, 
  Share2, 
  ExternalLink 
} from 'lucide-react';
import { getRegionThemeClasses } from '../lib/regionTheme';
import { getRoutePath } from '../lib/tenant';

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan'
};

// Must match keys and item lists from PublicInfrastructuresPage
const fallbackItems = [
  {
    id: 'fb-kesehatan-1',
    name: 'Rumah Sakit Bersalin',
    address: 'Jl. Sukalaya I No.22, Argasari, Kec. Cihideung, Kab. Tasikmalaya, Jawa Barat 46122',
    thumbnail: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=800&q=80',
    latitude: '-7.329874',
    longitude: '108.220912',
    description: 'Fasilitas penunjang kesehatan masyarakat khususnya untuk ibu melahirkan dan anak. Menyediakan layanan darurat 24 jam, kamar bersalin modern, dokter spesialis kandungan berkualitas, serta perawatan pasca-melahirkan yang nyaman bagi ibu dan bayi.',
    category: 'Kesehatan',
    gallery: [
      'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'fb-kesehatan-2',
    name: 'Puskesmas',
    address: 'Jl. Sukalaya I No.22, Argasari, Kec. Cihideung, Kab. Tasikmalaya, Jawa Barat 46122',
    thumbnail: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80',
    latitude: '-7.331203',
    longitude: '108.233809',
    description: 'Pusat Kesehatan Masyarakat yang melayani pengobatan dasar bagi warga sekitar. Menyediakan pelayanan dokter umum, poli gigi, imunisasi anak, konsultasi gizi, serta program penyuluhan kesehatan berkala untuk masyarakat umum.',
    category: 'Kesehatan',
    gallery: [
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'fb-pendidikan-1',
    name: 'SD Negeri 1 Cibeureum',
    address: 'Jl. Letjend Mashudi No.45, Setiajaya, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
    thumbnail: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80',
    latitude: '-7.350325',
    longitude: '108.243577',
    description: 'Sekolah Dasar Negeri berakreditasi A yang fokus pada mutu pendidikan karakter anak didik. Memiliki fasilitas laboratorium komputer, perpustakaan digital, sarana olahraga terpadu, serta program ekstrakurikuler kepramukaan dan seni tradisional yang aktif.',
    category: 'Pendidikan',
    gallery: [
      'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'fb-pendidikan-2',
    name: 'SMP Negeri 2 Cibeureum',
    address: 'Jl. KH. Khoer Affandi No.12, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
    thumbnail: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
    latitude: '-7.352451',
    longitude: '108.248911',
    description: 'Sekolah Menengah Pertama dengan fasilitas penunjang belajar mengajar yang lengkap dan modern. Didukung oleh kurikulum berbasis IT, laboratorium sains lengkap, serta lingkungan sekolah yang asri dan kondusif untuk tumbuh kembang prestasi akademis dan non-akademis siswa.',
    category: 'Pendidikan',
    gallery: [
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'fb-hotel-1',
    name: 'Hotel Santika Tasikmalaya',
    address: 'Jl. Yudanegara No.57, Yudanegara, Kec. Cihideung, Kota Tasikmalaya, Jawa Barat 46121',
    thumbnail: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    latitude: '-7.327566',
    longitude: '108.220912',
    description: 'Akomodasi hotel berbintang dengan fasilitas lengkap and pelayanan terbaik di pusat kota Tasikmalaya. Cocok untuk kebutuhan perjalanan bisnis maupun liburan keluarga dengan kolam renang outdoor, ballroom pertemuan, restoran berkelas internasional, serta akses mudah ke pusat perbelanjaan.',
    category: 'Hotel',
    gallery: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'fb-kuliner-1',
    name: 'Sentra Kuliner Nasi Toel Cibeureum',
    address: 'Jl. Letjend Mashudi No.88, Setiajaya, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
    thumbnail: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    latitude: '-7.351233',
    longitude: '108.249877',
    description: 'Sentra kuliner tradisional khas yang menyajikan hidangan nasi toel legendaris beserta aneka lauk pauk khas Priangan Timur. Menjadi destinasi favorit penikmat kuliner lokal maupun wisatawan luar daerah yang merindukan cita rasa rempah autentik nan lezat.',
    category: 'Wisata Kuliner',
    gallery: [
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'fb-hiburan-1',
    name: 'Taman Rekreasi & Hiburan Rakyat',
    address: 'Jl. KH. Khoer Affandi, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
    thumbnail: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80',
    latitude: '-7.353344',
    longitude: '108.251211',
    description: 'Taman bermain terbuka ramah anak yang dilengkapi area hijau, jogging track, dan panggung seni pertunjukan luar ruangan. Menjadi paru-paru kota sekaligus pusat interaksi sosial dan kegiatan kreatif pemuda-pemudi di wilayah Cibeureum.',
    category: 'Tempat Hiburan',
    gallery: [
      'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1575550959106-5a7defe28b56?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1473163928189-364b2c4e1135?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'fb-olahraga-1',
    name: 'Gelanggang Olahraga (GOR) Cibeureum',
    address: 'Jl. Letjend Mashudi, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
    thumbnail: 'https://images.unsplash.com/photo-1541252260730-0412e8e2108e?auto=format&fit=crop&w=800&q=80',
    latitude: '-7.350122',
    longitude: '108.241255',
    description: 'Fasilitas gedung olahraga tertutup untuk bulutangkis, basket, futsal, dan kegiatan olahraga warga. Memiliki kapasitas penonton tribun yang memadai, pencahayaan berstandar tanding, serta toilet dan ruang ganti yang bersih dan nyaman.',
    category: 'Olahraga',
    gallery: [
      'https://images.unsplash.com/photo-1541252260730-0412e8e2108e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1626245917088-75179cc4d1fa?auto=format&fit=crop&w=800&q=80'
    ]
  }
];

export default function PublicInfrastructureDetailPage() {
  const { id } = useParams();
  const [region, setRegion] = useState(defaultRegion);
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewImage, setPreviewImage] = useState(null);

  const {
    bgPrimaryClass,
    borderTopPrimaryClass,
    borderRightPrimaryClass,
    borderBottomPrimaryLightClass,
    borderLeftPrimaryClass,
  } = getRegionThemeClasses();

  useEffect(() => {
    const loadData = async () => {
      // Load profile
      try {
        const profileRes = await api.get('/public/profile');
        if (profileRes.data?.data) {
          setRegion(profileRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch region profile', err);
      }

      // Check if fallback mock item
      if (id && id.toString().startsWith('fb-')) {
        const found = fallbackItems.find(item => item.id === id);
        if (found) {
          setItem(found);
        } else {
          setError('Detail infrastruktur tidak ditemukan.');
        }
        setLoading(false);
        return;
      }

      // Load DB item
      try {
        const response = await api.get(`/public/infrastructures/${id}`);
        if (response.data?.data) {
          setItem(response.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch infrastructure detail', err);
        setError(err?.response?.data?.message ?? 'Gagal memuat detail infrastruktur.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const getGalleryImages = () => {
    if (!item) return [];
    
    // Robust check for gallery data type
    if (item.gallery) {
      if (Array.isArray(item.gallery) && item.gallery.length > 0) {
        return item.gallery;
      }
      if (typeof item.gallery === 'string' && item.gallery.trim() !== '') {
        try {
          const parsed = JSON.parse(item.gallery);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        } catch {
          // Handle comma-separated fallback
          const split = item.gallery.split(',').map(url => url.trim()).filter(Boolean);
          if (split.length > 0) {
            return split;
          }
        }
      }
    }
    
    // Generate fallback gallery images based on category if not defined (DB item fallback)
    const cat = (item.category || '').toLowerCase();
    const name = (item.name || '').toLowerCase();
    
    // Main thumbnail as first image
    const imgs = [item.thumbnail];
    
    if (cat.includes('kesehatan') || cat.includes('health') || name.includes('puskesmas') || name.includes('sakit') || name.includes('klinik')) {
      imgs.push(
        'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80'
      );
    } else if (cat.includes('pendidikan') || cat.includes('sekolah') || name.includes('sd') || name.includes('smp') || name.includes('sma')) {
      imgs.push(
        'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=600&q=80'
      );
    } else if (cat.includes('hotel') || cat.includes('penginapan') || name.includes('hotel') || name.includes('wisma')) {
      imgs.push(
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80'
      );
    } else if (cat.includes('kuliner') || cat.includes('makan') || name.includes('warung') || name.includes('cafe')) {
      imgs.push(
        'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=600&q=80'
      );
    } else if (cat.includes('olahraga') || name.includes('gor') || name.includes('lapangan')) {
      imgs.push(
        'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1626245917088-75179cc4d1fa?auto=format&fit=crop&w=600&q=80'
      );
    } else if (cat.includes('irigasi') || name.includes('embung') || name.includes('bendungan')) {
      imgs.push(
        'https://images.unsplash.com/photo-1508873696983-2df519f0397e?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80'
      );
    } else if (cat.includes('jalan') || name.includes('jalan') || name.includes('jembatan')) {
      imgs.push(
        'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80'
      );
    } else {
      imgs.push(
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80'
      );
    }
    
    return [...new Set(imgs)];
  };

  const galleryImages = getGalleryImages();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className={`w-12 h-12 rounded-full border-4 ${borderTopPrimaryClass} ${borderRightPrimaryClass} ${borderBottomPrimaryLightClass} ${borderLeftPrimaryClass} animate-spin`}></div>
          <p className="text-gray-500 text-sm font-semibold tracking-wide animate-pulse">MEMUAT HALAMAN...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar region={region} />

      {/* Header Banner */}
      <div className={`relative ${bgPrimaryClass} pt-28 pb-32 px-4 md:px-8 transition-colors duration-300 overflow-hidden`}>
        <div className="absolute inset-0 bg-black/5 pointer-events-none mix-blend-overlay"></div>
        <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30"></div>
        <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30"></div>
        
        <div className="max-w-5xl mx-auto text-center text-white relative z-10">
          <span className="text-[10px] md:text-xs font-semibold tracking-widest uppercase bg-white/20 px-3.5 py-1 rounded-full backdrop-blur-xs select-none">
            Detail Sarana Prasarana
          </span>
          <h1 className="text-2xl md:text-4xl font-bold mt-4 mb-2 font-serif leading-tight tracking-wide drop-shadow-sm">
            {item ? item.name : 'Detail Sarana'}
          </h1>
          <p className="text-xs md:text-sm text-white/95 max-w-xl mx-auto font-light tracking-wide flex items-center justify-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>{(region?.name || 'Cibeureum')}, Tasikmalaya</span>
          </p>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto px-4 md:px-6 -mt-12 relative z-20 w-full mb-20">
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-5 md:p-8">
          
          {/* Back Navigation & Actions */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-5 mb-6">
            <Link 
              to={getRoutePath(`/infrastructures?tab=${item?.category || 'Kesehatan'}`)}
              className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Kembali ke Daftar</span>
            </Link>
            
            <button className="text-gray-400 hover:text-gray-700 transition-colors p-2 rounded-lg hover:bg-gray-50">
              <Share2 className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>

          {error ? (
            <div className="bg-red-50 text-red-700 p-5 rounded-2xl text-sm border border-red-100">
              <span className="font-bold">Gagal:</span> {error}
            </div>
          ) : !item ? (
            <div className="text-center py-10 text-gray-500">
              Detail tidak tersedia.
            </div>
          ) : (
            <article className="space-y-6">
              
              {/* Image banner */}
              <div className="w-full h-[240px] sm:h-[320px] md:h-[400px] rounded-2xl overflow-hidden shadow-sm bg-gray-50 relative">
                <img 
                  src={resolveStorageUrl(item.thumbnail)} 
                  alt={item.name} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800";
                  }}
                />
              </div>

              {/* Grid Content */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                
                {/* Left side details: Main Description */}
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h2 className="text-lg md:text-xl font-bold text-gray-900 font-sans mb-3">
                      Deskripsi / Profil Sarana
                    </h2>
                    <p className="text-xs md:text-sm text-gray-600 font-light leading-relaxed text-justify whitespace-pre-line">
                      {item.description || 'Tidak ada deskripsi rinci untuk sarana ini.'}
                    </p>
                  </div>
                </div>

                {/* Right side details: Location metadata card */}
                <div className="space-y-5">
                  <div className="bg-[#F9FAFB] rounded-2xl p-5 border border-gray-100 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                      Informasi Lokasi
                    </h3>
                    
                    <div className="space-y-3.5 text-xs text-gray-600">
                      <div className="flex gap-2">
                        <Compass className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-gray-700 block">Kategori</span>
                          <span className="font-light">{item.category}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-gray-700 block">Alamat Lengkap</span>
                          <span className="font-light leading-relaxed">{item.address}</span>
                        </div>
                      </div>

                      {item.latitude && item.longitude && (
                        <div className="flex gap-2">
                          <Building className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-gray-700 block">Koordinat GPS</span>
                            <span className="font-light select-all">{item.latitude}, {item.longitude}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {item.latitude && item.longitude && (
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-full flex items-center justify-center gap-2 py-2.5 text-xs md:text-sm font-semibold rounded-xl text-white ${bgPrimaryClass} hover:opacity-90 active:scale-98 transition-all shadow-xs mt-2`}
                      >
                        <span>Navigasi Peta</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

              </div>

              {/* Gallery Section */}
              {galleryImages.length > 0 && (
                <div className="mt-12 pt-8 border-t border-gray-100">
                  <h2 className="text-lg md:text-xl font-bold text-gray-900 font-sans mb-1">
                    Galeri & Fasilitas
                  </h2>
                  <p className="text-xs text-gray-500 mb-6 font-light">
                    Dokumentasi sarana prasarana, kelengkapan, dan aktivitas pendukung yang tersedia. Klik gambar untuk memperbesar.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {galleryImages.map((imgUrl, index) => (
                      <div key={index} className="group relative rounded-xl overflow-hidden shadow-sm aspect-[4/3] bg-gray-50 border border-gray-100">
                        <img 
                          src={resolveStorageUrl(imgUrl)} 
                          alt={`Galeri ${item.name} ${index + 1}`} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 cursor-pointer"
                          onClick={() => setPreviewImage(resolveStorageUrl(imgUrl))}
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center justify-center">
                          <span className="text-white text-xs font-semibold bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-xs">Perbesar Gambar</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </article>
          )}

        </div>
      </div>

      {/* Lightbox Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-xs transition-all duration-300"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl bg-black">
            <img 
              src={previewImage} 
              alt="Pratinjau Galeri" 
              className="max-w-full max-h-[80vh] object-contain mx-auto"
            />
            <button 
              className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white rounded-full p-2.5 transition-colors focus:outline-none cursor-pointer"
              onClick={() => setPreviewImage(null)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
      )}

      <Footer region={region} />
    </div>
  );
}


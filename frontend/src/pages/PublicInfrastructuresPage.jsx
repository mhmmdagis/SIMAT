import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { getAuth } from '../lib/auth';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import OverlappingTabCards from '../components/OverlappingTabCards';
import { getRegionThemeClasses } from '../lib/regionTheme';
import { resolveStorageUrl } from '../lib/storage';
import { 
  Plus, 
  BookOpen, 
  Building2, 
  Utensils, 
  Compass, 
  Activity, 
  MapPin, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan'
};

// Fallback mockup data exactly matching the user's reference designs
const fallbackItems = {
  Kesehatan: [
    {
      id: 'fb-kesehatan-1',
      name: 'Rumah Sakit Bersalin',
      address: 'Jl. Sukalaya I No.22, Argasari, Kec. Cihideung, Kab. Tasikmalaya, Jawa Barat 46122',
      thumbnail: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=800&q=80',
      latitude: '-7.329874',
      longitude: '108.220912',
      description: 'Fasilitas penunjang kesehatan masyarakat khususnya untuk ibu melahirkan dan anak.',
      category: 'Kesehatan'
    },
    {
      id: 'fb-kesehatan-2',
      name: 'Puskesmas',
      address: 'Jl. Sukalaya I No.22, Argasari, Kec. Cihideung, Kab. Tasikmalaya, Jawa Barat 46122',
      thumbnail: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80',
      latitude: '-7.331203',
      longitude: '108.233809',
      description: 'Pusat Kesehatan Masyarakat yang melayani pengobatan dasar bagi warga sekitar.',
      category: 'Kesehatan'
    }
  ],
  Pendidikan: [
    {
      id: 'fb-pendidikan-1',
      name: 'SD Negeri 1 Cibeureum',
      address: 'Jl. Letjend Mashudi No.45, Setiajaya, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
      thumbnail: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80',
      latitude: '-7.350325',
      longitude: '108.243577',
      description: 'Sekolah Dasar Negeri berakreditasi A yang fokus pada mutu pendidikan karakter anak didik.',
      category: 'Pendidikan'
    },
    {
      id: 'fb-pendidikan-2',
      name: 'SMP Negeri 2 Cibeureum',
      address: 'Jl. KH. Khoer Affandi No.12, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
      thumbnail: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
      latitude: '-7.352451',
      longitude: '108.248911',
      description: 'Sekolah Menengah Pertama dengan fasilitas penunjang belajar mengajar yang lengkap dan modern.',
      category: 'Pendidikan'
    }
  ],
  Hotel: [
    {
      id: 'fb-hotel-1',
      name: 'Hotel Santika Tasikmalaya',
      address: 'Jl. Yudanegara No.57, Yudanegara, Kec. Cihideung, Kota Tasikmalaya, Jawa Barat 46121',
      thumbnail: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
      latitude: '-7.327566',
      longitude: '108.220912',
      description: 'Akomodasi hotel berbintang dengan fasilitas lengkap dan pelayanan terbaik di pusat kota Tasikmalaya.',
      category: 'Hotel'
    }
  ],
  'Wisata Kuliner': [
    {
      id: 'fb-kuliner-1',
      name: 'Sentra Kuliner Nasi Toel Cibeureum',
      address: 'Jl. Letjend Mashudi No.88, Setiajaya, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
      thumbnail: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
      latitude: '-7.351233',
      longitude: '108.249877',
      description: 'Sentra kuliner tradisional khas yang menyajikan hidangan nasi toel legendaris beserta aneka lauk pauk.',
      category: 'Wisata Kuliner'
    }
  ],
  'Tempat Hiburan': [
    {
      id: 'fb-hiburan-1',
      name: 'Taman Rekreasi & Hiburan Rakyat',
      address: 'Jl. KH. Khoer Affandi, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
      thumbnail: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80',
      latitude: '-7.353344',
      longitude: '108.251211',
      description: 'Taman bermain terbuka ramah anak yang dilengkapi area hijau, jogging track, dan panggung seni.',
      category: 'Tempat Hiburan'
    }
  ],
  Olahraga: [
    {
      id: 'fb-olahraga-1',
      name: 'Gelanggang Olahraga (GOR) Cibeureum',
      address: 'Jl. Letjend Mashudi, Kec. Cibeureum, Kota Tasikmalaya, Jawa Barat 46196',
      thumbnail: 'https://images.unsplash.com/photo-1541252260730-0412e8e2108e?auto=format&fit=crop&w=800&q=80',
      latitude: '-7.350122',
      longitude: '108.241255',
      description: 'Fasilitas gedung olahraga tertutup untuk bulutangkis, basket, futsal, dan kegiatan olahraga warga.',
      category: 'Olahraga'
    }
  ]
};

export default function PublicInfrastructuresPage() {
  const [region, setRegion] = useState(defaultRegion);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('tab') || 'Kesehatan';
  const scrollRef = useRef(null);

  const auth = getAuth();
  const userRole = auth?.user?.role;
  const adminDashboardLink = '/kecamatan/infrastructures';
  const showAdminLink = userRole === 'super_admin_kecamatan';

  const isDesa = region?.type === 'desa';
  const isKelurahan = region?.name?.toLowerCase().includes('kelurahan');

  const {
    bgPrimaryClass,
    textPrimaryClass,
    borderPrimaryClass,
    borderBottomPrimaryClass,
    borderTopPrimaryClass,
    borderRightPrimaryClass,
    borderBottomPrimaryLightClass,
    borderLeftPrimaryClass,
    hoverTextPrimaryClass,
  } = getRegionThemeClasses();

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Profile
        const profileRes = await api.get('/public/profile');
        if (profileRes.data?.data) {
          setRegion(profileRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch region profile', err);
      }

      try {
        // Fetch All Infrastructures (Max 50 items to filter on frontend)
        const infraRes = await api.get('/public/infrastructures?per_page=50');
        if (infraRes.data?.data?.items) {
          setItems(infraRes.data.data.items);
        }
      } catch (err) {
        console.error('Failed to fetch infrastructures', err);
        setError(err?.response?.data?.message ?? 'Gagal memuat data sarana prasarana.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const categories = [
    {
      id: 'Kesehatan',
      label: 'Kesehatan',
      sub: 'Fasilitas penunjang kesehatan masyarakat',
      icon: Plus,
      renderIcon: ({ textPrimaryClass, themeDark }) => (
        <div
          className={`w-6 h-6 border-2 rounded flex items-center justify-center shrink-0 ${
            themeDark ? 'border-[#5eb8ff]' : borderPrimaryClass
          }`}
        >
          <Plus
            className={`w-4 h-4 stroke-[3] ${themeDark ? 'text-[#5eb8ff]' : textPrimaryClass}`}
          />
        </div>
      ),
    },
    {
      id: 'Pendidikan',
      label: 'Pendidikan',
      sub: 'Sarana pendidikan dan sarana belajar mengajar',
      icon: BookOpen,
    },
    {
      id: 'Hotel',
      label: 'Hotel',
      sub: 'Sarana akomodasi dan penginapan',
      icon: Building2,
    },
    {
      id: 'Wisata Kuliner',
      label: 'Wisata Kuliner',
      sub: 'Pusat kuliner, rumah makan, dan jajanan khas',
      icon: Utensils,
    },
    {
      id: 'Tempat Hiburan',
      label: 'Tempat Hiburan',
      sub: 'Sarana hiburan, rekreasi, dan taman kota',
      icon: Compass,
    },
    {
      id: 'Olahraga',
      label: 'Olahraga',
      sub: 'Sarana olahraga dan pusat kebugaran masyarakat',
      icon: Activity,
    },
    {
      id: 'Lainnya',
      label: 'Lainnya',
      sub: 'Sarana dan prasarana umum lainnya',
      icon: Compass,
    },
  ];

  // Map backend items to frontend category
  const getMappedCategory = (dbCategory, dbName) => {
    const standardCategories = ['Kesehatan', 'Pendidikan', 'Hotel', 'Wisata Kuliner', 'Tempat Hiburan', 'Olahraga', 'Lainnya'];
    const matched = standardCategories.find(c => c.toLowerCase() === (dbCategory || '').trim().toLowerCase());
    if (matched) return matched;

    const catLower = (dbCategory || '').toLowerCase();
    const nameLower = (dbName || '').toLowerCase();
    
    if (catLower.includes('kesehatan') || catLower.includes('health') || nameLower.includes('puskesmas') || nameLower.includes('rumah sakit') || nameLower.includes('klinik') || nameLower.includes('posyandu')) {
      return 'Kesehatan';
    }
    if (catLower.includes('pendidikan') || catLower.includes('sekolah') || nameLower.includes('sdn') || nameLower.includes('smpn') || nameLower.includes('sman') || nameLower.includes('paud') || nameLower.includes('tk') || nameLower.includes('sekolah')) {
      return 'Pendidikan';
    }
    if (catLower.includes('hotel') || catLower.includes('penginapan') || catLower.includes('villa') || nameLower.includes('hotel') || nameLower.includes('wisma')) {
      return 'Hotel';
    }
    if (catLower.includes('kuliner') || catLower.includes('makan') || catLower.includes('restoran') || nameLower.includes('warung') || nameLower.includes('cafe') || nameLower.includes('resto') || nameLower.includes('nasi')) {
      return 'Wisata Kuliner';
    }
    if (catLower.includes('hiburan') || catLower.includes('wisata') || catLower.includes('taman') || catLower.includes('rekreasi') || nameLower.includes('taman') || nameLower.includes('wisata') || nameLower.includes('pantai')) {
      return 'Tempat Hiburan';
    }
    if (catLower.includes('olahraga') || catLower.includes('sport') || nameLower.includes('gor') || nameLower.includes('lapangan') || nameLower.includes('stadion') || nameLower.includes('gym')) {
      return 'Olahraga';
    }
    return 'Lainnya';
  };

  const activeCategories = [...categories];

  // Filter items by category
  const filteredDbItems = items.filter(item => getMappedCategory(item.category, item.name) === activeCategory);
  
  // Use DB items if present, else fallback to high fidelity mockup items
  const displayItems = items.length > 0 
    ? filteredDbItems 
    : (fallbackItems[activeCategory] || []);

  const activeCategoryInfo = activeCategories.find(c => c.id === activeCategory) || activeCategories[0];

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

  // Header texts exactly replicating the user's reference but dynamically customized
  const displayTitlePrefix = isDesa ? (isKelurahan ? 'Sarana Prasarana Kelurahan' : 'Sarana Prasarana Desa') : 'Sarana Prasarana Kecamatan';
  const displayTitleName = isDesa 
    ? (isKelurahan ? (region?.name || '').replace(/kelurahan/i, '').trim() : (region?.name || '').replace(/desa/i, '').trim())
    : 'Cibeureum';
  const displayTitle = `${displayTitlePrefix} ${displayTitleName} Tasikmalaya`;
  const displaySubtitle = `Berbagai sarana prasarana yang tersedia untuk masyarakat di ${isDesa ? (isKelurahan ? 'kelurahan' : 'desa') : 'kecamatan'} ${(region?.name || 'Cibeureum').toLowerCase()} tasikmalaya`;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar region={region} />
      
      {/* Header/Banner Section with Green Theme for Kelurahan/Desa and Blue for Kecamatan */}
      <div className={`relative ${bgPrimaryClass} pt-28 pb-32 px-4 md:px-8 transition-colors duration-300 overflow-hidden`}>
        {/* Decorative pattern overlays */}
        <div className="absolute inset-0 bg-black/5 pointer-events-none mix-blend-overlay"></div>
        {/* Subtle geometric circles representing modern Indonesian motifs */}
        <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30"></div>
        <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30"></div>
        
        <div className="max-w-5xl mx-auto text-center text-white relative z-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 font-serif leading-tight tracking-wide drop-shadow-sm">
            {displayTitle}
          </h1>
          <p className="text-sm md:text-base text-white/90 max-w-xl mx-auto font-light tracking-wide">
            {displaySubtitle}
          </p>
        </div>
      </div>

      <OverlappingTabCards
        tabs={activeCategories}
        activeId={activeCategory}
        onSelect={(id) => setSearchParams({ tab: id })}
        scrollRef={scrollRef}
        onScroll={scroll}
        borderBottomPrimaryClass={borderBottomPrimaryClass}
        textPrimaryClass={textPrimaryClass}
        hoverTextPrimaryClass={hoverTextPrimaryClass}
        scrollable
      />

      {/* Main Content Area */}
      <div className="max-w-5xl mx-auto px-4 md:px-6 pb-20 flex-1 w-full">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-10">
          
          {/* Active Category Header */}
          <div className="mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 font-serif leading-tight">
              {activeCategoryInfo.label}
            </h2>
            <p className="text-xs md:text-sm text-gray-500 mt-1 font-light">
              {activeCategoryInfo.sub}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-2xl text-sm mb-6 flex items-center gap-2">
              <span className="font-bold">Error:</span> {error}
            </div>
          )}

          {/* Items Listing */}
          {displayItems.length === 0 ? (
            <div className="py-16 text-center text-gray-500 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
              <p className="text-base font-medium text-gray-600 mb-1">Data Belum Tersedia</p>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Sarana prasarana untuk kategori {activeCategoryInfo.label} sedang dalam tahap pendataan.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {displayItems.map((item) => (
                <div 
                  key={item.id}
                  className="border border-gray-100 rounded-3xl p-5 md:p-6 bg-white flex flex-col md:flex-row gap-6 hover:shadow-md transition-all duration-300"
                >
                  {/* Left Column: Image */}
                  <div className="w-full md:w-[220px] lg:w-[260px] h-[140px] md:h-[150px] rounded-2xl overflow-hidden shrink-0 shadow-sm relative bg-gray-50">
                    <img 
                      src={resolveStorageUrl(item.thumbnail)} 
                      alt={item.name} 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800";
                      }}
                    />
                    {item.id.toString().startsWith('fb-') && (
                      <div className="absolute top-2 left-2 bg-yellow-400/90 text-white text-[9px] font-bold px-2 py-0.5 rounded flex items-center gap-1 shadow-xs backdrop-blur-xs select-none">
                        <Sparkles className="w-2.5 h-2.5" />
                        CONTOH
                      </div>
                    )}
                  </div>

                  {/* Right Column: Title, Address, Description & Buttons */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-base md:text-lg font-bold text-gray-900 leading-snug mb-2 font-sans">
                        {item.name}
                      </h3>
                      <p className="text-xs md:text-sm text-gray-500 font-light leading-relaxed text-justify mb-4">
                        {item.address}
                      </p>
                    </div>

                    {/* Action Buttons Row matching Figma spec */}
                    <div className="flex flex-wrap gap-2.5 mt-auto pt-2">
                      {item.latitude && item.longitude && (
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-semibold rounded-lg text-white ${bgPrimaryClass} hover:opacity-90 active:scale-95 transition-all shadow-sm`}
                        >
                          <span>Lihat Koordinat</span>
                          <MapPin className="w-3.5 h-3.5" />
                        </a>
                      )}
                      
                      <Link 
                        to={`/infrastructures/${item.id}`}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-semibold rounded-lg border ${borderPrimaryClass} ${textPrimaryClass} bg-white hover:bg-gray-50 active:scale-95 transition-all`}
                      >
                        <span>Selengkapnya</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      <Footer region={region} />
    </div>
  );
}

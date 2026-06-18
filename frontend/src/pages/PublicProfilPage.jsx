import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FileText, Map, Users, Building } from 'lucide-react';
import OverlappingTabCards from '../components/OverlappingTabCards';
import { getRegionThemeClasses } from '../lib/regionTheme';
import SeputarKecamatan from '../components/SeputarKecamatan';
import StrukturPemerintahan from '../components/StrukturPemerintahan';
import LembagaKecamatan from '../components/LembagaKecamatan';

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan'
};

export default function PublicProfilPage() {
  const [region, setRegion] = useState(defaultRegion);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'sejarah';
  const scrollRef = useRef(null);

  const {
    bgPrimaryClass,
    textPrimaryClass,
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
    const fetchProfile = async () => {
      try {
        const res = await api.get('/public/profile');
        if (res.data?.data) {
          setRegion(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch region profile, falling back to default', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const tabs = [
    { id: 'sejarah', label: 'Sejarah Kecamatan', desc: `Kilas berdirinya ${region?.name || ''}`, icon: FileText },
    { id: 'tentang', label: 'Tentang Kecamatan', desc: 'Cari tahu seputar geografi, batas wilayah, dan potensi', icon: Map },
    { id: 'struktur', label: 'Struktur Pemerintahan', desc: `Bagan struktur pemerintahan ${region?.name || ''}`, icon: Users },
    { id: 'lembaga', label: 'Lembaga Kecamatan', desc: 'Mengetahui profil yang menjabat dalam lembaga', icon: Building },
  ];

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
      
      {/* Header/Banner Section */}
      <div className={`relative ${bgPrimaryClass} pt-28 pb-32 px-4 md:px-8 transition-colors duration-300`}>
        <div className="max-w-5xl mx-auto text-center text-white">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 font-serif leading-tight">
            Profil {region?.name || ''} <br /> Tasikmalaya
          </h1>
          <p className="text-base md:text-lg text-white/90 max-w-xl mx-auto font-light tracking-wide">
            Berbagai informasi profil tentang {(region?.name || '').toLowerCase()} Tasikmalaya
          </p>
        </div>
        {/* Subtle Background Pattern/Overlay */}
        <div className="absolute inset-0 bg-black/10 pointer-events-none mix-blend-overlay"></div>
      </div>

      <OverlappingTabCards
        tabs={tabs}
        activeId={activeTab}
        onSelect={(id) => setSearchParams({ tab: id })}
        scrollRef={scrollRef}
        onScroll={scroll}
        borderBottomPrimaryClass={borderBottomPrimaryClass}
        textPrimaryClass={textPrimaryClass}
        hoverTextPrimaryClass={hoverTextPrimaryClass}
      />

      {/* Content Section */}
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 mb-16 flex-1 w-full">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {activeTab === 'sejarah' && (
            <div className="p-6 md:p-10">
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-1.5 h-8 ${bgPrimaryClass} rounded-full`}></div>
                <h2 className="text-2xl font-bold text-gray-900 font-serif">Sejarah</h2>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                <div className="space-y-5 text-gray-600 leading-relaxed text-[14px] md:text-[15px] text-justify">
                  <p>
                    Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged.
                  </p>
                  <p>
                    It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.
                  </p>
                </div>
                <div className="relative rounded-2xl overflow-hidden shadow-lg group">
                  <img 
                    src="/Kantor_Kecamatan_Cibeureum,_Tasikmalaya.jpg" 
                    alt="Sejarah Cibeureum" 
                    className="w-full h-[300px] md:h-[350px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                  <div className="absolute bottom-5 left-5 right-5 text-white transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <p className="font-bold text-lg drop-shadow-md">Bangunan Bersejarah</p>
                    <p className="text-xs text-gray-200 mt-0.5 drop-shadow-sm font-medium">{region?.name || ''}, Tasikmalaya</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tentang' && (
            <SeputarKecamatan region={region} isProfilPage={true} />
          )}

          {activeTab === 'struktur' && (
            <StrukturPemerintahan region={region} />
          )}

          {activeTab === 'lembaga' && (
            <LembagaKecamatan region={region} />
          )}

          {activeTab !== 'sejarah' && activeTab !== 'tentang' && activeTab !== 'struktur' && activeTab !== 'lembaga' && (
            <div className="p-6 md:p-10">
               <div className="flex items-center gap-3 mb-6">
                <div className={`w-1.5 h-8 ${bgPrimaryClass} rounded-full`}></div>
                <h2 className="text-2xl font-bold text-gray-900 font-serif">
                  {tabs.find(t => t.id === activeTab)?.label}
                </h2>
              </div>
              <div className="py-16 text-center text-gray-500 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                <div className="inline-flex justify-center items-center w-20 h-20 rounded-full bg-white shadow-sm mb-5">
                  {(() => {
                    const ActiveIcon = tabs.find(t => t.id === activeTab)?.icon
                    return ActiveIcon ? <ActiveIcon className="w-8 h-8 text-gray-400" /> : null
                  })()}
                </div>
                <p className="text-base font-medium text-gray-600 mb-1">Konten Sedang Disiapkan</p>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Informasi mengenai {tabs.find(t => t.id === activeTab)?.label.toLowerCase()} sedang dalam tahap pengembangan dan pengumpulan data.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer region={region} />
    </div>
  );
}

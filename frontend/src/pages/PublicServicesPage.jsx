import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import OverlappingTabCards from '../components/OverlappingTabCards';
import { getRegionThemeClasses } from '../lib/regionTheme';
import { 
  Clock, 
  CreditCard, 
  Users, 
  Baby, 
  FileMinus, 
  ArrowRightLeft, 
  Heart, 
  Info, 
  ShieldCheck, 
  FileText,
  AlertCircle,
  MapPin,
  CheckCircle2
} from 'lucide-react';

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan'
};

const SERVICE_ICONS = {
  CreditCard: CreditCard,
  Users: Users,
  Baby: Baby,
  FileMinus: FileMinus,
  ArrowRightLeft: ArrowRightLeft,
  Heart: Heart,
  ShieldCheck: ShieldCheck,
  Info: Info,
  FileText: FileText,
};

export default function PublicServicesPage() {
  const [region, setRegion] = useState(defaultRegion);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const scrollRef = useRef(null);

  const activeTab = searchParams.get('tab') || (services[0]?.slug ?? '');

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
    const fetchData = async () => {
      try {
        const [profileRes, servicesRes] = await Promise.all([
          api.get('/public/profile'),
          api.get('/public/services')
        ]);
        if (profileRes.data?.data) {
          setRegion(profileRes.data.data);
        }
        if (servicesRes.data?.data?.items) {
          setServices(servicesRes.data.data.items);
        }
      } catch (err) {
        console.error('Failed to fetch public services and profile', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Map dynamic services to OverlappingTabCards format
  const tabs = services.map(item => ({
    id: item.slug,
    label: item.title,
    desc: item.description.length > 50 ? item.description.slice(0, 50) + '...' : item.description,
    icon: SERVICE_ICONS[item.icon] || FileText,
  }));

  const activeService = services.find(item => item.slug === activeTab) || services[0];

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

  if (!loading && services.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <Navbar region={region} />
        <div className="flex-1 flex flex-col items-center justify-center py-24 px-4 text-center">
          <FileText className="w-16 h-16 text-gray-300 mb-4 animate-pulse" />
          <h2 className="text-xl font-bold text-gray-700">Layanan Publik Belum Tersedia</h2>
          <p className="text-xs text-gray-400 mt-2 max-w-sm">
            Saat ini belum ada data layanan publik dinamis yang ditambahkan oleh admin untuk wilayah {region.name}.
          </p>
        </div>
        <Footer region={region} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar region={region} />
      
      {/* Header/Banner Section */}
      <div className={`relative ${bgPrimaryClass} pt-28 pb-32 px-4 md:px-8 transition-colors duration-300 overflow-hidden`}>
        <div className="absolute inset-0 bg-black/10 pointer-events-none mix-blend-overlay"></div>
        <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30"></div>
        <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-8 border-white/10 opacity-30"></div>

        <div className="max-w-5xl mx-auto text-center text-white relative z-10">
          <h1 className="text-3xl md:text-5xl font-bold mt-4 mb-3 font-serif leading-tight tracking-wide drop-shadow-sm">
            Layanan Publik & Sipil
          </h1>
          <p className="text-xs md:text-sm text-white/90 max-w-xl mx-auto font-light tracking-wide flex items-center justify-center gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>Persyaratan, prosedur lengkap, dan alur permohonan dokumen warga</span>
          </p>
        </div>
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
        scrollable
      />

      {/* Content Section */}
      {activeService && (
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-4 mb-20 w-full flex-1 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 md:p-10 space-y-8">
            
            {/* Header Description */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={`w-1.5 h-8 ${bgPrimaryClass} rounded-full`}></div>
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 font-sans">
                  {activeService.title}
                </h2>
              </div>
              <p className="text-xs md:text-sm text-gray-600 font-light leading-relaxed text-justify">
                {activeService.description}
              </p>
            </div>

            {/* Quick Specs Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gray-50/50 rounded-2xl p-4 border border-gray-100 flex items-center gap-3">
                <Clock className={`w-5 h-5 shrink-0 ${textPrimaryClass}`} />
                <div>
                  <span className="text-[10px] text-gray-400 font-semibold block uppercase tracking-wider">Durasi Proses</span>
                  <span className="text-[12px] font-bold text-gray-700">{activeService.duration}</span>
                </div>
              </div>

              <div className="bg-gray-50/50 rounded-2xl p-4 border border-gray-100 flex items-center gap-3">
                <ShieldCheck className={`w-5 h-5 shrink-0 ${textPrimaryClass}`} />
                <div>
                  <span className="text-[10px] text-gray-400 font-semibold block uppercase tracking-wider">Biaya Pelayanan</span>
                  <span className="text-[12px] font-bold text-[#2196F3]">{activeService.cost}</span>
                </div>
              </div>

              <div className="bg-gray-50/50 rounded-2xl p-4 border border-gray-100 flex items-center gap-3">
                <MapPin className={`w-5 h-5 shrink-0 ${textPrimaryClass}`} />
                <div>
                  <span className="text-[10px] text-gray-400 font-semibold block uppercase tracking-wider">Lokasi Pelayanan</span>
                  <span className="text-[12px] font-bold text-gray-700 truncate block max-w-[200px]" title={activeService.location}>
                    {activeService.location}
                  </span>
                </div>
              </div>
            </div>

            {/* Requirements & Procedures Split Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Requirements Checklist */}
              <div className="lg:col-span-5 space-y-4">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                  Persyaratan Dokumen
                </h3>
                <div className="bg-[#FAFBFD] border border-gray-100 rounded-2xl p-5 space-y-3.5">
                  {Array.isArray(activeService.requirements) && activeService.requirements.map((req, idx) => (
                    <div key={idx} className="flex gap-2.5 items-start">
                      <CheckCircle2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                      <span className="text-xs text-gray-600 font-light leading-relaxed">
                        {req}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Procedures Step track */}
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                  Prosedur & Alur Pengajuan
                </h3>
                <div className="space-y-4 relative pl-3 border-l-2 border-dashed border-gray-100">
                  {Array.isArray(activeService.procedures) && activeService.procedures.map((proc, idx) => (
                    <div key={idx} className="relative pb-1 last:pb-0">
                      {/* Circle Bullet number */}
                      <div className={`absolute -left-[23px] top-0 w-[18px] h-[18px] rounded-full text-white text-[10px] font-bold flex items-center justify-center ${bgPrimaryClass} shadow-xs`}>
                        {idx + 1}
                      </div>
                      <div className="pl-4">
                        <p className="text-xs text-gray-700 leading-relaxed font-light text-justify">
                          {proc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Info Banner Alert */}
            {activeService.tips && (
              <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 flex gap-3.5 items-start">
                <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-[12px] font-bold text-blue-800 uppercase tracking-wide">Tips & Informasi Tambahan</h4>
                  <p className="text-xs text-blue-700/90 font-light mt-0.5 leading-relaxed text-justify">
                    {activeService.tips}
                  </p>
                </div>
              </div>
            )}

            {/* Form Download Section */}
            {activeService.form_name && (
              <div className="border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-400 shrink-0" />
                  <div>
                    <h4 className="text-[13px] font-bold text-gray-700">{activeService.form_name}</h4>
                    <p className="text-[11px] text-gray-400 font-light">Unduh formulir permohonan resmi untuk diisi secara offline</p>
                  </div>
                </div>
                {activeService.form_pdf_path ? (
                  <a 
                    href={activeService.form_pdf_path}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl text-white ${bgPrimaryClass} hover:opacity-90 active:scale-98 transition-all shadow-xs cursor-pointer`}
                  >
                    <span>Unduh Formulir (.PDF)</span>
                  </a>
                ) : (
                  <button 
                    onClick={() => {
                      alert(`Mengunduh berkas ${activeService.form_name}.pdf ... (Simulasi)`);
                    }}
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl text-white ${bgPrimaryClass} hover:opacity-90 active:scale-98 transition-all shadow-xs cursor-pointer`}
                  >
                    <span>Unduh Formulir (.PDF)</span>
                  </button>
                )}
              </div>
            )}

          </div>
        </div>
      )}

      <Footer region={region} />
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import OverlappingTabCards from '../components/OverlappingTabCards';
import { Users, Package, HeartPulse, BarChart3 } from 'lucide-react';
import StatistikKependudukan from '../components/statistik/StatistikKependudukan';
import StatistikBantuanSosial from '../components/statistik/StatistikBantuanSosial';
import StatistikKesehatan from '../components/statistik/StatistikKesehatan';
import { getRegionThemeClasses } from '../lib/regionTheme';

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan',
};

export default function PublicStatistikPage() {
  const [region, setRegion] = useState(defaultRegion);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'kependudukan';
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
    {
      id: 'kependudukan',
      label: 'Kependudukan',
      desc: 'Data jumlah dan sebaran penduduk wilayah',
      icon: Users,
    },
    {
      id: 'bantuan-sosial',
      label: 'Bantuan Sosial',
      desc: 'Info penerima dan distribusi bantuan sosial',
      icon: Package,
    },
    {
      id: 'kesehatan',
      label: 'Kesehatan',
      desc: 'Statistik layanan dan fasilitas kesehatan warga',
      icon: HeartPulse,
    },
  ];

  const handleTabSelect = (id) => {
    if (id === 'kependudukan') {
      setSearchParams({ tab: id });
      return;
    }
    if (id === 'bantuan-sosial') {
      const p = searchParams.get('program');
      setSearchParams({
        tab: id,
        program: ['raskin', 'buruh-migran'].includes(p) ? p : 'raskin',
      });
      return;
    }
    if (id === 'kesehatan') {
      const p = searchParams.get('program');
      setSearchParams({
        tab: id,
        program: ['jamkesmas', 'gizi-buruk', 'kehamilan'].includes(p) ? p : 'jamkesmas',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div
            className={`w-12 h-12 rounded-full border-4 ${borderTopPrimaryClass} ${borderRightPrimaryClass} ${borderBottomPrimaryLightClass} ${borderLeftPrimaryClass} animate-spin`}
          />
          <p className="text-gray-500 text-sm font-semibold tracking-wide animate-pulse">
            MEMUAT HALAMAN...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar region={region} />

      <div className={`relative ${bgPrimaryClass} pt-28 pb-32 px-4 md:px-8 transition-colors duration-300`}>
        <div className="max-w-5xl mx-auto text-center text-white">
          <h1 className="text-3xl md:text-4xl font-bold mt-4 mb-3 font-serif leading-tight">
            Statistik {region?.name || ''}
            <br />
            Tasikmalaya
          </h1>
          <p className="text-base md:text-lg text-white/90 max-w-xl mx-auto font-light tracking-wide">
            Kependudukan, bantuan sosial, dan kesehatan dalam satu portal informasi
          </p>
        </div>
        <div className="absolute inset-0 bg-black/10 pointer-events-none mix-blend-overlay" />
      </div>

      <OverlappingTabCards
        tabs={tabs}
        activeId={activeTab}
        onSelect={handleTabSelect}
        scrollRef={scrollRef}
        onScroll={scroll}
        borderBottomPrimaryClass={borderBottomPrimaryClass}
        textPrimaryClass={textPrimaryClass}
        hoverTextPrimaryClass={hoverTextPrimaryClass}
      />

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 mb-16 flex-1 w-full">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {activeTab === 'kependudukan' && <StatistikKependudukan region={region} />}
          {activeTab === 'bantuan-sosial' && <StatistikBantuanSosial region={region} />}
          {activeTab === 'kesehatan' && <StatistikKesehatan region={region} />}
        </div>
      </div>

      <Footer region={region} />
    </div>
  );
}

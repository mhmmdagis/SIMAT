import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import HeroSection from '../components/HeroSection';
import SambutanCamat from '../components/SambutanCamat';
import SeputarKecamatan from '../components/SeputarKecamatan';
import BeritaAgenda from '../components/BeritaAgenda';
import Artikel from '../components/Artikel';
import LinkTerkaitSosmed from '../components/LinkTerkaitSosmed';
import CTABanner from '../components/CTABanner';
import Footer from '../components/Footer';

const defaultRegion = {
  id: 'kec_main',
  name: 'Kecamatan Cibeureum',
  subdomain: 'kecamatan',
  type: 'kecamatan'
};

export default function PublicProfilePage() {
  const [region, setRegion] = useState(defaultRegion);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          {/* Custom modern rotating gradient spinner */}
          <div className="w-12 h-12 rounded-full border-4 border-t-[#2196F3] border-r-[#2196F3]/30 border-b-[#2196F3]/10 border-l-[#2196F3]/30 animate-spin"></div>
          <p className="text-gray-500 text-sm font-semibold tracking-wide animate-pulse">MEMUAT HALAMAN...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page-shell bg-white min-h-screen flex flex-col">
      <HeroSection region={region} />
      <SambutanCamat region={region} />
      <SeputarKecamatan region={region} />
      <BeritaAgenda region={region} />
      <Artikel region={region} />
      <LinkTerkaitSosmed region={region} />
      <CTABanner region={region} />
      <Footer region={region} />
    </div>
  );
}

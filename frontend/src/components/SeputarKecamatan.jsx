import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MapCibeureum from './MapCibeureum';
import PotensiDetailModal from './PotensiDetailModal';
import { api } from '../lib/api';
import { getRoutePath } from '../lib/tenant';
import { 
  Settings, 
  Building2, 
  Users, 
  UserCheck, 
  MapPin, 
  PieChart, 
  TrendingUp, 
  Award,
  Globe,
  Leaf,
  Store,
  Loader2,
  ChevronLeft
} from 'lucide-react';

const SeputarKecamatan = ({ region, isProfilPage = false }) => {
  const isDesa = region?.type === 'desa' || isProfilPage;
  
  // Toggles for Kecamatan homepage vs Desa/Kelurahan Profil page
  const [activeTab, setActiveTab] = useState(isProfilPage ? 'Geografi' : 'Geografis');
  const [subTab, setSubTab] = useState('Luas Wilayah');

  // State untuk selected kelurahan data
  const [selectedKelurahan, setSelectedKelurahan] = useState({
    name: 'Setianagara',
    area: null,
    rt: 23,
    rw: 7
  });

  // Potency states for village profiles
  const [potencies, setPotencies] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loadingPotencies, setLoadingPotencies] = useState(false);
  const [selectedPotency, setSelectedPotency] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDesaFilter, setSelectedDesaFilter] = useState('all');
  const [boundary, setBoundary] = useState(null);

  useEffect(() => {
    const fetchBoundary = async () => {
      try {
        const response = await api.get('/public/boundary', {
          params: { region_id: region?.id }
        });
        if (response.data?.data) {
          setBoundary(response.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch public boundary:', err);
      }
    };
    fetchBoundary();
  }, [region?.id]);

  useEffect(() => {
    if (!isProfilPage || activeTab !== 'Potensi') return;

    const fetchPotencies = async () => {
      setLoadingPotencies(true);
      try {
        const [potenciesRes, regionsRes] = await Promise.all([
          api.get('/public/potencies', {
            params: { region_id: region?.id }
          }),
          api.get('/public/regions')
        ]);
        
        const apiItems = potenciesRes.data?.data?.items ?? [];
        
        // Fetch regions/desas
        if (regionsRes.data?.data) {
          setRegions(regionsRes.data.data);
        }
        
        // Define default fallback potencies including expanded dataset
        const defaultPotencies = [
          {
            id: 'default-1',
            name: 'Sentra Keripik Singkong',
            thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Produksi, Kelurahan A, Tasikmalaya',
            coordinates: '-7.330000,108.220000',
            description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
            region: { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan' }
          },
          {
            id: 'default-2',
            name: 'Sentra Keripik Singkong',
            thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Produksi, Kelurahan B, Tasikmalaya',
            coordinates: '-7.335000,108.225000',
            description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
            region: { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan' }
          },
          {
            id: 'default-3',
            name: 'Sentra Keripik Singkong',
            thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Produksi, Kelurahan C, Tasikmalaya',
            coordinates: '-7.340000,108.230000',
            description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
            region: { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan' }
          },
          {
            id: 'default-4',
            name: 'Sentra Batik Tradisional',
            thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Kerajinan, Kelurahan A, Tasikmalaya',
            coordinates: '-7.332000,108.222000',
            description: 'Sentra kerajinan batik tulis dan cap tradisional dengan motif khas Priangan Timur yang dikembangkan secara turun-temurun oleh pengrajin lokal.',
            region: { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan' }
          },
          {
            id: 'default-5',
            name: 'Sentra Batik Tradisional',
            thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Kerajinan, Kelurahan D, Tasikmalaya',
            coordinates: '-7.345000,108.235000',
            description: 'Sentra kerajinan batik tulis dan cap tradisional dengan motif khas Priangan Timur yang dikembangkan secara turun-temurun oleh pengrajin lokal.',
            region: { id: 'kel_d', name: 'Kelurahan D', type: 'kelurahan' }
          },
          {
            id: 'default-6',
            name: 'Budidaya Madu Lanceng',
            thumbnail: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800',
            address: 'Kebun Madu, Kelurahan B, Tasikmalaya',
            coordinates: '-7.337000,108.227000',
            description: 'Produksi madu murni berkualitas tinggi dari budidaya lebah trigona (lanceng) yang dikelola oleh kelompok tani hutan kemasyarakatan.',
            region: { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan' }
          },
          {
            id: 'default-7',
            name: 'Pengolahan Kopi Robusta',
            thumbnail: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800',
            address: 'Kebun Kopi, Kelurahan C, Tasikmalaya',
            coordinates: '-7.342000,108.232000',
            description: 'Pengolahan biji kopi pilihan jenis robusta dari kebun dataran tinggi di lereng pegunungan dengan citarasa yang kuat dan aroma khas.',
            region: { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan' }
          },
          {
            id: 'default-8',
            name: 'Kerajinan Anyaman Mendong',
            thumbnail: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Anyaman, Kelurahan E, Tasikmalaya',
            coordinates: '-7.350000,108.240000',
            description: 'Kerajinan anyaman mendong tradisional khas daerah yang diproduksi secara mandiri oleh pengrajin lokal untuk dikirim ke pasar domestik maupun ekspor.',
            region: { id: 'kel_e', name: 'Kelurahan E', type: 'kelurahan' }
          }
        ];

        // Map API items and merge with default potencies
        const mappedApiItems = apiItems.map(item => ({
          id: item.id,
          name: item.name,
          thumbnail: item.thumbnail,
          address: item.address || ('Sentra Produksi, ' + (region?.name || '')),
          coordinates: item.coordinates || '-7.325000,108.220000',
          description: item.description,
          region: item.region,
          region_id: item.region_id
        }));

        setPotencies([...mappedApiItems, ...defaultPotencies]);
      } catch (err) {
        console.error('Failed to fetch public potencies, using premium defaults', err);
        // Set default regions based on dummy data
        const defaultRegions = [
          { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan' },
          { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan' },
          { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan' },
          { id: 'kel_d', name: 'Kelurahan D', type: 'kelurahan' },
          { id: 'kel_e', name: 'Kelurahan E', type: 'kelurahan' }
        ];
        setRegions(defaultRegions);
        setPotencies([
          {
            id: 'default-1',
            name: 'Sentra Keripik Singkong',
            thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Produksi, Kelurahan A, Tasikmalaya',
            coordinates: '-7.330000,108.220000',
            description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
            region: { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan' }
          },
          {
            id: 'default-2',
            name: 'Sentra Keripik Singkong',
            thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Produksi, Kelurahan B, Tasikmalaya',
            coordinates: '-7.335000,108.225000',
            description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
            region: { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan' }
          },
          {
            id: 'default-3',
            name: 'Sentra Keripik Singkong',
            thumbnail: 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Produksi, Kelurahan C, Tasikmalaya',
            coordinates: '-7.340000,108.230000',
            description: 'Produksi keripik singkong renyah dengan berbagai varian rasa yang diproduksi secara tradisional menggunakan bahan baku pilihan berkualitas tinggi.',
            region: { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan' }
          },
          {
            id: 'default-4',
            name: 'Sentra Batik Tradisional',
            thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Kerajinan, Kelurahan A, Tasikmalaya',
            coordinates: '-7.332000,108.222000',
            description: 'Sentra kerajinan batik tulis dan cap tradisional dengan motif khas Priangan Timur yang dikembangkan secara turun-temurun oleh pengrajin lokal.',
            region: { id: 'kel_a', name: 'Kelurahan A', type: 'kelurahan' }
          },
          {
            id: 'default-5',
            name: 'Sentra Batik Tradisional',
            thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Kerajinan, Kelurahan D, Tasikmalaya',
            coordinates: '-7.345000,108.235000',
            description: 'Sentra kerajinan batik tulis dan cap tradisional dengan motif khas Priangan Timur yang dikembangkan secara turun-temurun oleh pengrajin lokal.',
            region: { id: 'kel_d', name: 'Kelurahan D', type: 'kelurahan' }
          },
          {
            id: 'default-6',
            name: 'Budidaya Madu Lanceng',
            thumbnail: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800',
            address: 'Kebun Madu, Kelurahan B, Tasikmalaya',
            coordinates: '-7.337000,108.227000',
            description: 'Produksi madu murni berkualitas tinggi dari budidaya lebah trigona (lanceng) yang dikelola oleh kelompok tani hutan kemasyarakatan.',
            region: { id: 'kel_b', name: 'Kelurahan B', type: 'kelurahan' }
          },
          {
            id: 'default-7',
            name: 'Pengolahan Kopi Robusta',
            thumbnail: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800',
            address: 'Kebun Kopi, Kelurahan C, Tasikmalaya',
            coordinates: '-7.342000,108.232000',
            description: 'Pengolahan biji kopi pilihan jenis robusta dari kebun dataran tinggi di lereng pegunungan dengan citarasa yang kuat dan aroma khas.',
            region: { id: 'kel_c', name: 'Kelurahan C', type: 'kelurahan' }
          },
          {
            id: 'default-8',
            name: 'Kerajinan Anyaman Mendong',
            thumbnail: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=800',
            address: 'Sentra Anyaman, Kelurahan E, Tasikmalaya',
            coordinates: '-7.350000,108.240000',
            description: 'Kerajinan anyaman mendong tradisional khas daerah yang diproduksi secara mandiri oleh pengrajin lokal untuk dikirim ke pasar domestik maupun ekspor.',
            region: { id: 'kel_e', name: 'Kelurahan E', type: 'kelurahan' }
          }
        ]);
      } finally {
        setLoadingPotencies(false);
      }
    };

    fetchPotencies();
  }, [isProfilPage, activeTab, region?.id, region?.name]);

  // Layout 1: SPECIAL DESA/KELURAHAN PROFIL PAGE LAYOUT (Exactly matching Screenshot 3)
  if (isProfilPage) {
    return (
      <section className="w-full py-6 font-sans">
        
        {/* Top Toggle Pills - Geografi Kelurahan / Potensi Kelurahan */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-white rounded-full p-1 shadow-sm border border-gray-100">
            <button
              onClick={() => setActiveTab('Geografi')}
              className={`px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 ${
                activeTab === 'Geografi'
                  ? 'bg-[#2196F3] text-white shadow-md'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Geografi Kelurahan
            </button>
            <button
              onClick={() => setActiveTab('Potensi')}
              className={`px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 ${
                activeTab === 'Potensi'
                  ? 'bg-[#2196F3] text-white shadow-md'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Potensi Kelurahan
            </button>
          </div>
        </div>

        {/* Card Main Container */}
        <div className="w-full bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
          
          {/* Card Header Title */}
          <h2 className="text-xl sm:text-2xl font-bold text-[#1e293b] mb-6">
            {activeTab === 'Geografi' ? 'Geografi' : 'Potensi'}
          </h2>

          {activeTab === 'Geografi' && (
            <>
              {/* Green Sub Tabs */}
              <div className="flex border-b border-gray-200 mb-6">
                <button
                  onClick={() => setSubTab('Luas Wilayah')}
                  className={`pb-3 px-2 mr-6 text-xs sm:text-sm font-semibold transition-all relative ${
                    subTab === 'Luas Wilayah'
                      ? 'text-[#2196F3]'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  Luas Wilayah
                  {subTab === 'Luas Wilayah' && (
                    <div className="absolute bottom-[-1px] left-0 w-full h-[3px] bg-[#2196F3] rounded-t-full"></div>
                  )}
                </button>
                <button
                  onClick={() => setSubTab('Batas Wilayah')}
                  className={`pb-3 px-2 text-xs sm:text-sm font-semibold transition-all relative ${
                    subTab === 'Batas Wilayah'
                      ? 'text-[#2196F3]'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  Batas Wilayah
                  {subTab === 'Batas Wilayah' && (
                    <div className="absolute bottom-[-1px] left-0 w-full h-[3px] bg-[#2196F3] rounded-t-full"></div>
                  )}
                </button>
              </div>

              {/* Subtab Content 1: Luas Wilayah (Map with connecting lines and dots to 3 cards) */}
              {subTab === 'Luas Wilayah' && (
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#334155] mb-6">
                    Luas Wilayah dan Pembagian Wilayah Administratif
                  </h3>
                  
                  {/* Desktop View: Aspect Ratio Container for Map + Connecting Lines + Absolute Cards */}
                  <div className="hidden md:block relative w-full max-w-[850px] mx-auto aspect-[850/450] overflow-hidden">
                    
                    {/* SVG Map Container occupying full absolute space */}
                    <div className="absolute inset-0 w-full h-full z-10">
                      <svg viewBox="0 0 850 450" className="w-full h-full select-none" fill="none" xmlns="http://www.w3.org/2000/svg">
                        
                        {/* Shadow Filter for Map Polygon */}
                        <defs>
                          <filter id="filter_desa" x="0" y="0" width="518.262" height="437.058" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                            <feFlood flood-opacity="0" result="BackgroundImageFix"/>
                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                            <feOffset dx="3.52045" dy="3.52045"/>
                            <feGaussianBlur stdDeviation="1.76022"/>
                            <feComposite in2="hardAlpha" operator="out"/>
                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.13 0"/>
                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
                          </filter>
                        </defs>

                        {/* Draw Map Polygon Outline from User's SVG */}
                        <g filter="url(#filter_desa)">
                          <path 
                            d="M267.178 8.8042L485.234 0.517578C487.956 31.9648 496.178 97.7916 507.285 109.521C518.392 121.25 499.935 190.476 489.318 223.623C476.904 219.033 426.433 257.408 402.749 277.168H378.248L363.548 300.116H316.18V331.351L296.579 354.299V367.685C286.507 377.46 257.378 393.693 221.444 380.434C186.163 350.347 138.141 359.399 118.541 367.685L44.2221 429.518H18.088L0.721436 418.044C45.9833 358.516 98.2991 270.062 97.3068 194.938C96.0001 96.0068 125.074 78.9233 139.775 82.748V62.9872C152.297 57.0377 185.509 46.1587 218.177 50.2383L250.028 32.3899L243.494 26.6529L251.661 18.3661H267.178L267.178 8.8042Z" 
                            fill="#fcfdfd"
                          />
                          <path 
                            d="M267.178 8.8042L485.234 0.517578C487.956 31.9648 496.178 97.7916 507.285 109.521C518.392 121.25 499.935 190.476 489.318 223.623C476.904 219.033 426.433 257.408 402.749 277.168H378.248L363.548 300.116H316.18V331.351L296.579 354.299V367.685C286.507 377.46 257.378 393.693 221.444 380.434C186.163 350.347 138.141 359.399 118.541 367.685L44.2221 429.518H18.088L0.721436 418.044C45.9833 358.516 98.2991 270.062 97.3068 194.938C96.0001 96.0068 125.074 78.9233 139.775 82.748V62.9872C152.297 57.0377 185.509 46.1587 218.177 50.2383L250.028 32.3899L243.494 26.6529L251.661 18.3661H267.178L267.178 8.8042Z" 
                            stroke="#2196F3"
                            strokeWidth="3"
                            strokeLinejoin="round"
                          />
                        </g>

                        {/* Connecting Pointer Lines */}
                        <path d="M150 240 L310 110 L590 110" stroke="#2196F3" strokeWidth="2" strokeDasharray="5 4" fill="none" opacity="0.9" />
                        <path d="M175 275 L590 275" stroke="#2196F3" strokeWidth="2" strokeDasharray="5 4" fill="none" opacity="0.9" />
                        <path d="M145 335 L235 375 L590 375" stroke="#2196F3" strokeWidth="2" strokeDasharray="5 4" fill="none" opacity="0.9" />

                        {/* Pointer Line solid terminal right before the HTML cards */}
                        <line x1="560" y1="110" x2="600" y2="110" stroke="#2196F3" strokeWidth="2" />
                        <line x1="560" y1="275" x2="600" y2="275" stroke="#2196F3" strokeWidth="2" />
                        <line x1="560" y1="375" x2="600" y2="375" stroke="#2196F3" strokeWidth="2" />

                        {/* Glowing Circular Interactive Dots on Map */}
                        <g>
                          <circle cx="150" cy="240" r="7" fill="#2196F3" opacity="0.4" className="animate-ping" />
                          <circle cx="150" cy="240" r="6" fill="#2196F3" />
                          <circle cx="150" cy="240" r="3" fill="white" />
                        </g>

                        <g>
                          <circle cx="175" cy="275" r="7" fill="#2196F3" opacity="0.4" className="animate-ping" />
                          <circle cx="175" cy="275" r="6" fill="#2196F3" />
                          <circle cx="175" cy="275" r="3" fill="white" />
                        </g>

                        <g>
                          <circle cx="145" cy="335" r="7" fill="#2196F3" opacity="0.4" className="animate-ping" />
                          <circle cx="145" cy="335" r="6" fill="#2196F3" />
                          <circle cx="145" cy="335" r="3" fill="white" />
                        </g>

                      </svg>
                    </div>

                    {/* Absolute HTML Cards positioned dynamically next to the pointer lines */}
                    {/* Card 1: Luas Wilayah (Y = 110, which is 24.4% from top) */}
                    <div 
                      className="absolute right-[2%] sm:right-[4%] lg:right-[8%] top-[24.4%] -translate-y-1/2 z-20 w-[160px] sm:w-[220px] bg-white border border-slate-200 shadow-sm rounded-xl px-3 sm:px-5 py-2.5 flex items-center justify-between hover:shadow-md transition-shadow"
                    >
                      <span className="text-[#2196F3] font-bold text-sm sm:text-lg">{region?.land_area || region?.luas_wilayah || "11,00 Ha"}</span>
                      <span className="text-slate-600 font-medium text-[11px] sm:text-xs">Luas Wilayah</span>
                    </div>

                    {/* Card 2: Jumlah RT (Y = 275, which is 61.1% from top) */}
                    <div 
                      className="absolute right-[2%] sm:right-[4%] lg:right-[8%] top-[61.1%] -translate-y-1/2 z-20 w-[160px] sm:w-[220px] bg-white border border-slate-200 shadow-sm rounded-xl px-3 sm:px-5 py-2.5 flex items-center justify-between hover:shadow-md transition-shadow"
                    >
                      <span className="text-[#2196F3] font-bold text-sm sm:text-lg">{region?.jumlah_rt || "0000"}</span>
                      <span className="text-slate-600 font-medium text-[11px] sm:text-xs">Jumlah RT</span>
                    </div>

                    {/* Card 3: Jumlah RW (Y = 375, which is 83.3% from top) */}
                    <div 
                      className="absolute right-[2%] sm:right-[4%] lg:right-[8%] top-[83.3%] -translate-y-1/2 z-20 w-[160px] sm:w-[220px] bg-white border border-slate-200 shadow-sm rounded-xl px-3 sm:px-5 py-2.5 flex items-center justify-between hover:shadow-md transition-shadow"
                    >
                      <span className="text-[#2196F3] font-bold text-sm sm:text-lg">{region?.jumlah_rw || "000"}</span>
                      <span className="text-slate-600 font-medium text-[11px] sm:text-xs">Jumlah RW</span>
                    </div>

                  </div>

                  {/* Mobile View: Stacked Map & Cards (md:hidden) */}
                  <div className="block md:hidden w-full space-y-6">
                    {/* SVG Map (Centered, smaller) */}
                    <div className="w-full max-w-[280px] mx-auto bg-slate-50/50 rounded-2xl border border-slate-100 p-4">
                      <svg viewBox="0 0 518 437" className="w-full h-auto select-none" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <g>
                          <path 
                            d="M267.178 8.8042L485.234 0.517578C487.956 31.9648 496.178 97.7916 507.285 109.521C518.392 121.25 499.935 190.476 489.318 223.623C476.904 219.033 426.433 257.408 402.749 277.168H378.248L363.548 300.116H316.18V331.351L296.579 354.299V367.685C286.507 377.46 257.378 393.693 221.444 380.434C186.163 350.347 138.141 359.399 118.541 367.685L44.2221 429.518H18.088L0.721436 418.044C45.9833 358.516 98.2991 270.062 97.3068 194.938C96.0001 96.0068 125.074 78.9233 139.775 82.748V62.9872C152.297 57.0377 185.509 46.1587 218.177 50.2383L250.028 32.3899L243.494 26.6529L251.661 18.3661H267.178L267.178 8.8042Z" 
                            fill="#dbeeff"
                            stroke="#2196F3"
                            strokeWidth="4"
                            strokeLinejoin="round"
                          />
                        </g>
                      </svg>
                    </div>

                    {/* 3 Grid Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl px-5 py-4 flex items-center justify-between">
                        <span className="text-slate-600 font-semibold text-xs">Luas Wilayah</span>
                        <span className="text-[#2196F3] font-bold text-sm sm:text-base">{region?.land_area || region?.luas_wilayah || "11,00 Ha"}</span>
                      </div>
                      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl px-5 py-4 flex items-center justify-between">
                        <span className="text-slate-600 font-semibold text-xs">Jumlah RT</span>
                        <span className="text-[#2196F3] font-bold text-sm sm:text-base">{region?.jumlah_rt || "0000"}</span>
                      </div>
                      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl px-5 py-4 flex items-center justify-between">
                        <span className="text-slate-600 font-semibold text-xs">Jumlah RW</span>
                        <span className="text-[#2196F3] font-bold text-sm sm:text-base">{region?.jumlah_rw || "000"}</span>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* Subtab Content 2: Batas Wilayah (Green layout) */}
              {subTab === 'Batas Wilayah' && (
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#334155] mb-6">
                    Batas Wilayah
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[#475569]">
                    <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 flex items-start gap-4">
                      <div className="w-10 h-10 bg-slate-200 rounded flex items-center justify-center text-slate-600 font-bold shrink-0 shadow-inner">
                        U
                      </div>
                      <div>
                        <p className="font-bold text-[#2196F3] mb-1 text-sm">Sebelah Utara</p>
                        <p className="text-[13px] text-slate-600 leading-relaxed font-light">
                          Kecamatan Purbaratu
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 flex items-start gap-4">
                      <div className="w-10 h-10 bg-slate-200 rounded flex items-center justify-center text-slate-600 font-bold shrink-0 shadow-inner">
                        S
                      </div>
                      <div>
                        <p className="font-bold text-[#2196F3] mb-1 text-sm">Sebelah Selatan</p>
                        <p className="text-[13px] text-slate-600 leading-relaxed font-light">
                          Kecamatan Tamansari
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 flex items-start gap-4">
                      <div className="w-10 h-10 bg-slate-200 rounded flex items-center justify-center text-slate-600 font-bold shrink-0 shadow-inner">
                        T
                      </div>
                      <div>
                        <p className="font-bold text-[#2196F3] mb-1 text-sm">Sebelah Timur</p>
                        <p className="text-[13px] text-slate-600 leading-relaxed font-light">
                          Kecamatan Manonjaya
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 flex items-start gap-4">
                      <div className="w-10 h-10 bg-slate-200 rounded flex items-center justify-center text-slate-600 font-bold shrink-0 shadow-inner">
                        B
                      </div>
                      <div>
                        <p className="font-bold text-[#2196F3] mb-1 text-sm">Sebelah Barat</p>
                        <p className="text-[13px] text-slate-600 leading-relaxed font-light">
                          Kecamatan Tawang
                        </p>
                      </div>
                    </div>
                  </div>



                </div>
              )}
            </>
          )}

          {/* Potensi Kelurahan (Green theme) */}
          {activeTab === 'Potensi' && (
            <div className="w-full">
              {loadingPotencies ? (
                <div className="py-20 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-10 h-10 text-[#2196F3] animate-spin" />
                  <p className="text-gray-400 text-xs sm:text-sm font-medium tracking-wide">Memuat Potensi Kelurahan...</p>
                </div>
              ) : selectedPotency ? (
                /* Detail View - EXACTLY matching the user's photo */
                <div className="w-full flex flex-col">
                  
                  {/* Title Bar with Back Button, Name, Address and Coordinate Button */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5 mb-6">
                    
                    {/* Back Button, Name, and Address */}
                    <div className="flex items-start gap-4">
                      <button 
                        onClick={() => setSelectedPotency(null)}
                        className="mt-1 flex items-center justify-center w-8 h-8 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all shadow-sm shrink-0"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      
                      <div className="flex flex-col">
                        <h3 className="text-lg sm:text-xl font-bold text-slate-800 leading-snug">
                          {selectedPotency.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl leading-relaxed font-light">
                          {selectedPotency.address}
                        </p>
                      </div>
                    </div>

                    {/* Pill-shaped Green "Lihat Koordinat" Button with Location Icon on the Right */}
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedPotency.name + ' ' + selectedPotency.address)}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-[#2196F3] text-white flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold hover:bg-[#1976D2] transition-all shadow-sm hover:shadow active:scale-95 shrink-0 self-start sm:self-auto"
                    >
                      <span>Lihat Koordinat</span>
                      <MapPin className="w-4 h-4" strokeWidth={2.5} />
                    </a>

                  </div>

                  {/* Body Content - Photo Left, Text Right */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Left Column: Image of Wood Craft Chairs with beautiful rounding */}
                    <div className="lg:col-span-6 w-full relative group rounded-2xl overflow-hidden shadow-md">
                      <img 
                        src={selectedPotency.thumbnail} 
                        alt={selectedPotency.name} 
                        className="w-full aspect-[16/10] object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none"></div>
                    </div>

                    {/* Right Column: Potency Description text */}
                    <div className="lg:col-span-6 w-full text-slate-600 text-justify text-sm sm:text-base leading-relaxed tracking-wide space-y-4 font-light">
                      {selectedPotency.description.split('\n\n').map((para, index) => (
                        <p key={index}>
                          {para}
                        </p>
                      ))}
                    </div>

                  </div>

                </div>
              ) : (
                /* Catalog Grid View of Potencies */
                <div className="w-full">
                  {/* Header row: description + "Lihat Semua" link */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <p className="text-slate-500 text-xs sm:text-sm font-light">
                      Berikut adalah ragam potensi industri kreatif, pertanian, serta produk unggulan di wilayah {region?.name || ''}:
                    </p>
                  </div>

                  {/* Filter Kelurahan Buttons */}
                  {regions.length > 0 && (
                    <div className="mb-6 pb-4 border-b border-slate-100">
                      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Filter Kelurahan</p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setSelectedDesaFilter('all')}
                          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                            selectedDesaFilter === 'all'
                              ? 'bg-[#2196F3] text-white shadow-xs'
                              : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                          }`}
                        >
                          Semua Kelurahan
                        </button>
                        {regions.map((reg) => {
                          const cleanName = reg.name
                            .replace('Desa ', '')
                            .replace('Kelurahan ', '')
                            .trim();
                          const displayName = `Kelurahan ${cleanName}`;
                          return (
                            <button
                              key={reg.id}
                              onClick={() => setSelectedDesaFilter(String(reg.id))}
                              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                                selectedDesaFilter === String(reg.id)
                                  ? 'bg-[#2196F3] text-white shadow-xs'
                                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                              }`}
                            >
                              {displayName}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {potencies
                      .filter((item) => {
                        if (selectedDesaFilter === 'all') return true;
                        return String(item.region_id || item.region?.id) === selectedDesaFilter;
                      })
                      .map((item) => {
                      const isFallback = String(item.id).startsWith('default-');
                      // Real API items → Open modal; fallback → inline detail
                      if (!isFallback) {
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              setSelectedPotency(item);
                              setModalOpen(true);
                            }}
                            className="group bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col hover:-translate-y-1 text-left cursor-pointer"
                          >
                            {/* Image card top */}
                            <div className="w-full aspect-[16/10] overflow-hidden relative bg-slate-100 shrink-0">
                              <img 
                                src={item.thumbnail} 
                                alt={item.name} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800'; }}
                              />
                              <div className="absolute top-3 left-3 bg-[#2196F3] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                                Unggulan
                              </div>
                            </div>
                            
                            {/* Card contents */}
                            <div className="p-5 flex-1 flex flex-col justify-between">
                              <div>
                                <h4 className="font-bold text-slate-800 text-sm sm:text-base group-hover:text-[#2196F3] transition-colors duration-300 line-clamp-1">
                                  {item.name}
                                </h4>
                                {item.region && item.region.name && (
                                  <span className="inline-block mt-2 text-[9px] sm:text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                                    Dari Kelurahan {item.region.name?.replace('Desa ', '').replace('Kelurahan ', '').trim() || 'Tidak Diketahui'}
                                  </span>
                                )}
                                <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed font-light">
                                  {item.description}
                                </p>
                              </div>
                              
                              <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-50 shrink-0">
                                <span className="text-[10px] sm:text-xs text-slate-400 flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  {(item.address || '').split(',')[0] || region?.name || ''}
                                </span>
                                <span className="text-[#2196F3] text-xs font-bold flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                                  Selengkapnya &rarr;
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      }

                      // Fallback items → keep inline detail view (onClick)
                      return (
                        <div 
                          key={item.id} 
                          onClick={() => setSelectedPotency(item)}
                          className="group cursor-pointer bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col hover:-translate-y-1"
                        >
                          {/* Image card top */}
                          <div className="w-full aspect-[16/10] overflow-hidden relative bg-slate-100 shrink-0">
                            <img 
                              src={item.thumbnail} 
                              alt={item.name} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-3 left-3 bg-amber-400 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                              Contoh
                            </div>
                          </div>
                          
                          {/* Card contents */}
                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <h4 className="font-bold text-slate-800 text-sm sm:text-base group-hover:text-[#2196F3] transition-colors duration-300 line-clamp-1">
                                {item.name}
                              </h4>
                              <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed font-light">
                                {item.description}
                              </p>
                            </div>
                            
                            <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-50 shrink-0">
                              <span className="text-[10px] sm:text-xs text-slate-400 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                {item.address.split(',')[0]}
                              </span>
                              <span className="text-[#2196F3] text-xs font-bold flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                                Detail &rarr;
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </section>
    );
  }

  // Layout 2: STANDARD KECAMATAN HOMEPAGE LAYOUT (Frame 104 - 4 grid cards + subdistrict map)
  return (
    <section className="w-full py-16 px-4 md:px-8 bg-slate-50/30 font-sans">
      
      {/* Component Main Heading */}
      <h2 
        className="text-3xl md:text-[38px] text-center text-slate-800 mb-6 font-medium"
        style={{ fontFamily: "'Lora', serif" }}
      >
        Seputar Kecamatan
      </h2>

      {/* Main Tab Pills - Frame 104 style */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        <button
          onClick={() => setActiveTab('Geografis')}
          className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-300 ${
            activeTab === 'Geografis'
              ? 'bg-[#2196F3] text-white border-[#2196F3] shadow-sm'
              : 'bg-white text-[#2196F3] border-blue-200 hover:border-blue-300 hover:bg-blue-50/20'
          }`}
        >
          Geografis
        </button>
        <button
          onClick={() => setActiveTab('Kependudukan')}
          className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-300 ${
            activeTab === 'Kependudukan'
              ? 'bg-[#2196F3] text-white border-[#2196F3] shadow-sm'
              : 'bg-white text-[#2196F3] border-blue-200 hover:border-blue-300 hover:bg-blue-50/20'
          }`}
        >
          Kependudukan
        </button>
        <button
          onClick={() => setActiveTab('Potensi Daerah')}
          className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-300 ${
            activeTab === 'Potensi Daerah'
              ? 'bg-[#2196F3] text-white border-[#2196F3] shadow-sm'
              : 'bg-white text-[#2196F3] border-blue-200 hover:border-blue-300 hover:bg-blue-50/20'
          }`}
        >
          Potensi Daerah
        </button>
      </div>

      {/* Large Frame Container */}
      <div className="w-full max-w-6xl mx-auto bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,0.07)] border-2 border-slate-200 p-6 md:p-10">
        
        {/* Tab 1: Geografis (Exact Match of Screenshot 2) */}
        {activeTab === 'Geografis' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center">
            
            {/* Title showing selected kelurahan */}
            {selectedKelurahan?.name && (
              <div className="lg:col-span-12">
                <h3 className="text-lg sm:text-xl font-bold text-slate-700 mb-2">
                  Data Kelurahan <span className="text-[#2196F3]">{selectedKelurahan.name}</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">Klik pada wilayah di peta untuk melihat detail data setiap kelurahan</p>
              </div>
            )}
            
            {/* Left: SVG Map (Take 7 cols on lg) */}
            <div className="lg:col-span-7 w-full">
              <MapCibeureum isDesa={isDesa} onSelectKelurahan={setSelectedKelurahan} selectedKelurahan={selectedKelurahan?.name} />
            </div>

            {/* Right: 4 Shaded Data Cards (Take 5 cols on lg) */}
            <div className="lg:col-span-5 w-full grid grid-cols-2 gap-4 sm:gap-6 justify-center">
              
              {/* Card 1: Luas Wilayah (Uses cog icon) */}
              <div className="bg-white border-2 border-slate-300 rounded-2xl p-5 flex flex-col items-center justify-center text-center shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_20px_rgba(33,150,243,0.15)] hover:border-blue-300 transition-all duration-300 aspect-[1.1] w-full max-w-[200px] mx-auto">
                <div className="w-12 h-8 bg-blue-50 rounded flex items-center justify-center text-blue-500 mb-3">
                  <Settings className="w-5 h-5 animate-[spin_10s_linear_infinite]" strokeWidth={2} />
                </div>
                <span className="text-slate-500 font-medium text-[11px] sm:text-xs tracking-wide uppercase">Luas Wilayah</span>
                <span className="text-slate-800 font-bold text-lg sm:text-xl mt-1 transition-all duration-300 ease-in-out">
                  {selectedKelurahan?.area ? `${selectedKelurahan.area} Ha` : '-'}
                </span>
                {selectedKelurahan?.name && <span className="text-[10px] text-[#2196F3] mt-2 font-semibold">{selectedKelurahan.name}</span>}
              </div>

              {/* Card 2: Jumlah Kelurahan */}
              <div className="bg-white border-2 border-slate-300 rounded-2xl p-5 flex flex-col items-center justify-center text-center shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_20px_rgba(33,150,243,0.15)] hover:border-blue-300 transition-all duration-300 aspect-[1.1] w-full max-w-[200px] mx-auto">
                <div className="w-12 h-8 bg-blue-50 rounded flex items-center justify-center text-blue-500 mb-3">
                  <Building2 className="w-5 h-5 text-blue-500" strokeWidth={2} />
                </div>
                <span className="text-slate-500 font-medium text-[11px] sm:text-xs tracking-wide uppercase">Jumlah Kelurahan</span>
                <span className="text-slate-800 font-bold text-lg sm:text-xl mt-1 transition-all duration-300 ease-in-out">{region?.jumlah_kelurahan || "9"}</span>
              </div>

              {/* Card 3: Jumlah RW */}
              <div className="bg-white border-2 border-slate-300 rounded-2xl p-5 flex flex-col items-center justify-center text-center shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_20px_rgba(33,150,243,0.15)] hover:border-blue-300 transition-all duration-300 aspect-[1.1] w-full max-w-[200px] mx-auto">
                <div className="w-12 h-8 bg-blue-50 rounded flex items-center justify-center text-blue-500 mb-3">
                  <Users className="w-5 h-5 text-blue-500" strokeWidth={2} />
                </div>
                <span className="text-slate-500 font-medium text-[11px] sm:text-xs tracking-wide uppercase">Jumlah RW</span>
                <span className="text-slate-800 font-bold text-lg sm:text-xl mt-1 transition-all duration-300 ease-in-out">{selectedKelurahan?.rw || region?.jumlah_rw || "83"}</span>
                {selectedKelurahan?.name && <span className="text-[10px] text-[#2196F3] mt-2 font-semibold">{selectedKelurahan.name}</span>}
              </div>

              {/* Card 4: Jumlah RT */}
              <div className="bg-white border-2 border-slate-300 rounded-2xl p-5 flex flex-col items-center justify-center text-center shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_20px_rgba(33,150,243,0.15)] hover:border-blue-300 transition-all duration-300 aspect-[1.1] w-full max-w-[200px] mx-auto">
                <div className="w-12 h-8 bg-blue-50 rounded flex items-center justify-center text-blue-500 mb-3">
                  <UserCheck className="w-5 h-5 text-blue-500" strokeWidth={2} />
                </div>
                <span className="text-slate-500 font-medium text-[11px] sm:text-xs tracking-wide uppercase">Jumlah RT</span>
                <span className="text-slate-800 font-bold text-lg sm:text-xl mt-1 transition-all duration-300 ease-in-out">{selectedKelurahan?.rt || region?.jumlah_rt || "180"}</span>
                {selectedKelurahan?.name && <span className="text-[10px] text-[#2196F3] mt-2 font-semibold">{selectedKelurahan.name}</span>}
              </div>

            </div>

            {/* Batas Wilayah Line Divider (Full Width) */}
            <div className="flex items-center gap-4 mt-4 lg:col-span-12">
              <span className="font-semibold text-blue-500 text-sm tracking-wide whitespace-nowrap">Batas Wilayah</span>
              <div className="h-[2px] bg-slate-300 w-full rounded-full" />
            </div>

            {/* Bottom: 4 Columns Batas Wilayah */}
            <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-1">
              
              {/* Utara */}
              <div className="flex items-start gap-3.5 bg-white p-4 rounded-xl border-2 border-slate-300 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:border-blue-300 hover:shadow-[0_4px_14px_rgba(33,150,243,0.12)] transition-all duration-300">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-base shrink-0">
                  U
                </div>
                <div>
                  <h4 className="font-bold text-blue-500 text-[13px] tracking-wide">Utara (U)</h4>
                  <p className="text-[12px] text-slate-600 mt-1 leading-relaxed font-light">
                    Kecamatan Purbaratu
                  </p>
                </div>
              </div>

              {/* Selatan */}
              <div className="flex items-start gap-3.5 bg-white p-4 rounded-xl border-2 border-slate-300 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:border-blue-300 hover:shadow-[0_4px_14px_rgba(33,150,243,0.12)] transition-all duration-300">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-base shrink-0">
                  S
                </div>
                <div>
                  <h4 className="font-bold text-blue-500 text-[13px] tracking-wide">Selatan (S)</h4>
                  <p className="text-[12px] text-slate-600 mt-1 leading-relaxed font-light">
                    Kecamatan Tamansari
                  </p>
                </div>
              </div>

              {/* Timur */}
              <div className="flex items-start gap-3.5 bg-white p-4 rounded-xl border-2 border-slate-300 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:border-blue-300 hover:shadow-[0_4px_14px_rgba(33,150,243,0.12)] transition-all duration-300">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-base shrink-0">
                  T
                </div>
                <div>
                  <h4 className="font-bold text-blue-500 text-[13px] tracking-wide">Timur (T)</h4>
                  <p className="text-[12px] text-slate-600 mt-1 leading-relaxed font-light">
                    Kecamatan Manonjaya
                  </p>
                </div>
              </div>

              {/* Barat */}
              <div className="flex items-start gap-3.5 bg-white p-4 rounded-xl border-2 border-slate-300 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:border-blue-300 hover:shadow-[0_4px_14px_rgba(33,150,243,0.12)] transition-all duration-300">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-base shrink-0">
                  B
                </div>
                <div>
                  <h4 className="font-bold text-blue-500 text-[13px] tracking-wide">Barat (B)</h4>
                  <p className="text-[12px] text-slate-600 mt-1 leading-relaxed font-light">
                    Kecamatan Tawang
                  </p>
                </div>
              </div>

            </div>



          </div>
        )}

        {/* Tab 2: Kependudukan (Premium Layout) */}
        {activeTab === 'Kependudukan' && (
          <div className="py-4">
            <h3 
              className="text-2xl font-bold text-slate-800 mb-6 text-center" 
              style={{ fontFamily: "'Lora', serif" }}
            >
              Demografi Kependudukan
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              
              {/* Stat Card 1 */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-center">
                <PieChart className="w-8 h-8 text-[#2196F3] mx-auto mb-3" />
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Penduduk</p>
                <p className="text-3xl font-extrabold text-slate-800 mt-2">78.945 <span className="text-sm font-medium text-slate-400">Jiwa</span></p>
              </div>

              {/* Stat Card 2 */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-center">
                <TrendingUp className="w-8 h-8 text-[#2196F3] mx-auto mb-3" />
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Kepadatan Penduduk</p>
                <p className="text-3xl font-extrabold text-slate-800 mt-2">1.746 <span className="text-sm font-medium text-slate-400">Jiwa/Km²</span></p>
              </div>

              {/* Stat Card 3 */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-center">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-[#2196F3] font-bold mx-auto mb-3 text-sm">L</div>
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Laki-Laki</p>
                <p className="text-3xl font-extrabold text-slate-800 mt-2">39.840 <span className="text-sm font-medium text-slate-400">Jiwa</span></p>
              </div>

              {/* Stat Card 4 */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-center">
                <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center text-pink-500 font-bold mx-auto mb-3 text-sm">P</div>
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Perempuan</p>
                <p className="text-3xl font-extrabold text-slate-800 mt-2">39.105 <span className="text-sm font-medium text-slate-400">Jiwa</span></p>
              </div>

            </div>

            {/* Simple Visual Distribution Bars */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 max-w-3xl mx-auto">
              <h4 className="font-semibold text-slate-700 text-sm mb-4 text-center">Rasio Jenis Kelamin</h4>
              
              <div className="w-full h-6 bg-pink-200 rounded-full overflow-hidden flex shadow-inner">
                <div 
                  className="h-full bg-blue-500 flex items-center justify-center text-white text-[10px] sm:text-xs font-bold transition-all duration-500"
                  style={{ width: '50.4%' }}
                >
                  Laki-laki (50.4%)
                </div>
                <div 
                  className="h-full bg-pink-500 flex items-center justify-center text-white text-[10px] sm:text-xs font-bold transition-all duration-500 ml-auto"
                  style={{ width: '49.6%' }}
                >
                  Perempuan (49.6%)
                </div>
              </div>
              <p className="text-slate-500 text-xs text-center mt-3 font-light leading-relaxed">
                Rasio penduduk Kecamatan Cibeureum seimbang antara laki-laki dan perempuan dengan persebaran yang merata di 9 Kelurahan.
              </p>
            </div>

          </div>
        )}

        {/* Tab 3: Potensi Daerah (Premium Layout) */}
        {activeTab === 'Potensi Daerah' && (
          <div className="py-4">
            <h3 
              className="text-2xl font-bold text-slate-800 mb-6 text-center" 
              style={{ fontFamily: "'Lora', serif" }}
            >
              Potensi Unggulan Daerah
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Potensi 1 */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-[#2196F3] mb-4 shadow-sm border border-blue-100">
                  <Leaf className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-800 text-base mb-2">Pertanian & Hortikultura</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-light">
                  Pengembangan teknologi pertanian modern dan hidroponik, terutama pada sektor sayur mayur serta tanaman hias di kelurahan pegunungan.
                </p>
              </div>

              {/* Potensi 2 */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 mb-4 shadow-sm border border-amber-100">
                  <Store className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-800 text-base mb-2">UMKM & Industri Kreatif</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-light">
                  Berbagai industri kerajinan tangan lokal, pengolahan makanan khas, dan sentra konveksi kreatif yang mandiri dan berkembang pesat.
                </p>
              </div>

              {/* Potensi 3 */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-sky-50 rounded-xl flex items-center justify-center text-sky-600 mb-4 shadow-sm border border-sky-100">
                  <Globe className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-800 text-base mb-2">Perikanan Darat</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-light">
                  Budidaya ikan air tawar di kolam terpal dan bioflok oleh kelompok peternak kelurahan guna mendukung ketahanan pangan mandiri.
                </p>
              </div>

              {/* Potensi 4 */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-4 shadow-sm border border-indigo-100">
                  <Award className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-800 text-base mb-2">Pariwisata & Kuliner</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-light">
                  Sentra kuliner lokal bernuansa pedesaan alami dan kawasan agrowisata yang menarik kunjungan wisatawan domestik secara konsisten.
                </p>
              </div>

            </div>

          </div>
        )}

      </div>

      {/* Potensi Detail Modal */}
      <PotensiDetailModal 
        isOpen={modalOpen}
        potencyId={selectedPotency?.id}
        potency={selectedPotency}
        onClose={() => {
          setModalOpen(false);
          setSelectedPotency(null);
        }}
      />
    </section>
  );
};

export default SeputarKecamatan;

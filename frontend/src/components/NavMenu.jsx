import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { getRoutePath } from '../lib/tenant';

const ProfilBuildingIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <rect x="0.5" y="0.5" width="39" height="39" rx="8" fill="white" stroke="#BDBDBD"/>
    <path d="M16.5 29.5V25.5H22.5V29.5M15.5 13.5H15.51M23.5 13.5H23.51M19.5 13.5H19.51M19.5 17.5H19.51M19.5 21.5H19.51M23.5 17.5H23.51M23.5 21.5H23.51M15.5 17.5H15.51M15.5 21.5H15.51M13.5 9.5H25.5C26.6046 9.5 27.5 10.3954 27.5 11.5V27.5C27.5 28.6046 26.6046 29.5 25.5 29.5H13.5C12.3954 29.5 11.5 28.6046 11.5 27.5V11.5C11.5 10.3954 12.3954 9.5 13.5 9.5Z" stroke="#2196F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const PotensiStoreIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <rect x="0.5" y="0.5" width="39" height="39" rx="8" fill="white" stroke="#BDBDBD"/>
    <path d="M12.5 17.5H27.5M14.5 12.5H25.5L27.5 17.5V27.5C27.5 28.6046 26.6046 29.5 25.5 29.5H14.5C13.3954 29.5 12.5 28.6046 12.5 27.5V17.5L14.5 12.5Z" stroke="#2196F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M17.5 17.5V21.5M22.5 17.5V21.5" stroke="#2196F3" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const StatistikChartIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <rect x="0.5" y="0.5" width="39" height="39" rx="8" fill="white" stroke="#BDBDBD"/>
    <path d="M13.5 28.5V22.5M18.5 28.5V16.5M23.5 28.5V20.5M28.5 28.5V12.5" stroke="#2196F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const KependudukanIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <rect x="0.5" y="0.5" width="39" height="39" rx="8" fill="white" stroke="#BDBDBD"/>
    <path d="M20 12.5C22.0711 12.5 23.75 14.1789 23.75 16.25C23.75 18.3211 22.0711 20 20 20C17.9289 20 16.25 18.3211 16.25 16.25C16.25 14.1789 17.9289 12.5 20 12.5Z" stroke="#2196F3" strokeWidth="2"/>
    <path d="M13.5 27.5C13.5 23.9772 16.3523 21.25 20 21.25C23.6477 21.25 26.5 23.9772 26.5 27.5" stroke="#2196F3" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const BantuanSosialIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <rect x="0.5" y="0.5" width="39" height="39" rx="8" fill="white" stroke="#BDBDBD"/>
    <path d="M14.5 16.5H25.5L23.5 24.5H16.5L14.5 16.5Z" stroke="#2196F3" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M16.5 24.5V27.5H23.5V24.5" stroke="#2196F3" strokeWidth="2" strokeLinecap="round"/>
    <path d="M17.5 13.5H22.5L20 16.5L17.5 13.5Z" stroke="#2196F3" strokeWidth="2" strokeLinejoin="round"/>
  </svg>
);

const KesehatanIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <rect x="0.5" y="0.5" width="39" height="39" rx="8" fill="white" stroke="#BDBDBD"/>
    <path d="M20 12.5V27.5M12.5 20H27.5" stroke="#2196F3" strokeWidth="2" strokeLinecap="round"/>
    <path d="M20 12.5C22.7614 12.5 25 14.7386 25 17.5V20H15V17.5C15 14.7386 17.2386 12.5 20 12.5Z" stroke="#2196F3" strokeWidth="2"/>
  </svg>
);

const NavMenu = ({ isScrolled }) => {
  const { themeDark } = useTheme();
  const [activeDropdown, setActiveDropdown] = useState(null);
  const megaPanel = themeDark ? 'nav-mega-menu' : 'bg-white rounded-2xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] border border-gray-100';
  const megaSidebar = themeDark
    ? 'nav-mega-menu__sidebar'
    : 'bg-gradient-to-br from-[#E6F3FF] to-[#7CB8FF]';
  const megaBody = themeDark ? 'nav-mega-menu__body' : 'bg-white';

  const profilMenu = [
    { label: 'Sejarah Kecamatan', href: '/profil?tab=sejarah' },
    { label: 'Tentang Kecamatan', href: '/profil?tab=tentang' },
    { label: 'Struktur Pemerintahan', href: '/profil?tab=struktur' },
    { label: 'Lembaga Kecamatan', href: '/profil?tab=lembaga' },
  ];

  const saranaMenu = [
    { label: 'Fasilitas Kesehatan', href: '/infrastructures?tab=Kesehatan' },
    { label: 'Fasilitas Pendidikan', href: '/infrastructures?tab=Pendidikan' },
    { label: 'Hotel & Penginapan', href: '/infrastructures?tab=Hotel' },
    { label: 'Wisata Kuliner', href: '/infrastructures?tab=Wisata Kuliner' },
    { label: 'Tempat Hiburan', href: '/infrastructures?tab=Tempat Hiburan' },
    { label: 'Fasilitas Olahraga', href: '/infrastructures?tab=Olahraga' },
  ];

  const statistikMenu = [
    { label: 'Kependudukan', href: '/statistik?tab=kependudukan', icon: KependudukanIcon },
    { label: 'Raskin', href: '/statistik?tab=bantuan-sosial&program=raskin', icon: BantuanSosialIcon },
    { label: 'Buruh Migran', href: '/statistik?tab=bantuan-sosial&program=buruh-migran', icon: BantuanSosialIcon },
    { label: 'Jamkesmas', href: '/statistik?tab=kesehatan&program=jamkesmas', icon: KesehatanIcon },
    { label: 'Gizi Buruk', href: '/statistik?tab=kesehatan&program=gizi-buruk', icon: KesehatanIcon },
    { label: 'Kehamilan', href: '/statistik?tab=kesehatan&program=kehamilan', icon: KesehatanIcon },
  ];

  const layananMenu = [
    { label: 'Pembuatan KTP', href: '/layanan?tab=ktp' },
    { label: 'Pembuatan Kartu Keluarga', href: '/layanan?tab=kk' },
    { label: 'Pembuatan Akta Kelahiran', href: '/layanan?tab=akta-kelahiran' },
    { label: 'Pembuatan Akta Kematian', href: '/layanan?tab=akta-kematian' },
    { label: 'Surat Pindah (PWNI)', href: '/layanan?tab=pindah' },
    { label: 'Surat Pengantar Nikah', href: '/layanan?tab=nikah' },
  ];

  const menuItems = [
    { label: 'PROFIL', hasDropdown: true, id: 'profil', href: '/profil' },
    { label: 'SARANA PRASARANA', hasDropdown: true, id: 'sarana', href: '/infrastructures' },
    { label: 'BERITA', hasDropdown: false, id: 'berita', href: '/news' },
    { label: 'LAYANAN PUBLIK', hasDropdown: true, id: 'layanan', href: '/layanan' },
    { label: 'STATISTIK', hasDropdown: true, id: 'statistik', href: '/statistik' },
  ];

  return (
    <div 
      className={`hidden lg:flex flex-1 items-center justify-center gap-8 px-6 border-r h-full transition-colors duration-300 relative ${isScrolled ? 'border-gray-200' : 'border-white/20'}`}
      onMouseLeave={() => setActiveDropdown(null)}
    >
      {menuItems.map((item, index) => (
        <div 
          key={index}
          className="h-full flex items-center"
          onMouseEnter={() => setActiveDropdown(item.id)}
        >
          <Link
            to={getRoutePath(item.href)}
            className={`group flex items-center gap-1.5 text-[12px] lg:text-[13px] font-bold tracking-wide transition-all duration-300 ${isScrolled ? 'text-gray-700 hover:text-blue-600' : '!text-white hover:!text-gray-200'}`}
          >
            {item.label}
            {item.hasDropdown && (
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${activeDropdown === item.id ? 'rotate-180' : ''}`} />
            )}
          </Link>
        </div>
      ))}

      {/* Mega Menu Dropdown for PROFIL */}
      <div 
        className={`absolute top-full left-1/2 -translate-x-1/2 pt-5 w-[680px] z-50 transition-all duration-300 origin-top ${activeDropdown === 'profil' ? 'opacity-100 scale-y-100 pointer-events-auto' : 'opacity-0 scale-y-95 pointer-events-none hidden'}`}
        onMouseEnter={() => setActiveDropdown('profil')}
        onMouseLeave={() => setActiveDropdown(null)}
      >
        <div className={`w-full flex overflow-hidden ${megaPanel}`}>
          <div className={`w-[220px] shrink-0 p-5 flex flex-col relative overflow-hidden ${megaSidebar}`}>
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-white/30 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <div className="scale-75 origin-left"><ProfilBuildingIcon /></div>
              <h3 className="text-gray-900 font-bold text-[14px] mt-2 mb-1.5 tracking-tight">Profil</h3>
              <p className="text-gray-800/80 text-[11px] leading-relaxed font-medium pr-2">
                Cari tahu seputar geografi, batas wilayah, potensi Kecamatan
              </p>
            </div>
          </div>
          <div className={`flex-1 p-5 grid grid-cols-2 gap-x-5 gap-y-1.5 content-start ${megaBody}`}>
            {profilMenu.map((subItem, idx) => (
              <Link key={idx} to={getRoutePath(subItem.href)} className="nav-mega-menu__link flex items-center gap-2.5 p-2 rounded-[12px] hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all group/item">
                <div className="shrink-0 group-hover/item:scale-105 transition-transform duration-300 scale-75">
                  <ProfilBuildingIcon />
                </div>
                <span className="text-[12px] font-semibold text-gray-700 group-hover/item:text-blue-600 transition-colors">
                  {subItem.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mega Menu Dropdown for SARANA PRASARANA */}
      <div 
        className={`absolute top-full left-1/2 -translate-x-1/2 pt-5 w-[840px] z-50 transition-all duration-300 origin-top ${activeDropdown === 'sarana' ? 'opacity-100 scale-y-100 pointer-events-auto' : 'opacity-0 scale-y-95 pointer-events-none hidden'}`}
        onMouseEnter={() => setActiveDropdown('sarana')}
        onMouseLeave={() => setActiveDropdown(null)}
      >
        <div className={`w-full flex overflow-hidden ${megaPanel}`}>
          <div className={`w-[220px] shrink-0 p-5 flex flex-col relative overflow-hidden ${megaSidebar}`}>
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-white/30 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <div className="scale-75 origin-left"><ProfilBuildingIcon /></div>
              <h3 className="text-gray-900 font-bold text-[14px] mt-2 mb-1.5 tracking-tight leading-tight">Sarana Prasarana</h3>
              <p className="text-gray-800/80 text-[11px] leading-relaxed font-medium pr-2">
                Informasi detail terkait fasilitas umum dan layanan fisik di Kecamatan
              </p>
            </div>
          </div>
          <div className={`flex-1 p-5 grid grid-cols-3 gap-x-5 gap-y-1.5 content-start ${megaBody}`}>
            {saranaMenu.map((subItem, idx) => (
              <Link key={idx} to={getRoutePath(subItem.href)} className="nav-mega-menu__link flex items-center gap-2.5 p-2 rounded-[12px] hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all group/item">
                <div className="shrink-0 group-hover/item:scale-105 transition-transform duration-300 scale-75">
                  <ProfilBuildingIcon />
                </div>
                <span className="text-[12px] font-semibold text-gray-700 group-hover/item:text-blue-600 transition-colors leading-tight">
                  {subItem.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mega Menu Dropdown for LAYANAN PUBLIK */}
      <div 
        className={`absolute top-full left-1/2 -translate-x-1/2 pt-5 w-[680px] z-50 transition-all duration-300 origin-top ${activeDropdown === 'layanan' ? 'opacity-100 scale-y-100 pointer-events-auto' : 'opacity-0 scale-y-95 pointer-events-none hidden'}`}
        onMouseEnter={() => setActiveDropdown('layanan')}
        onMouseLeave={() => setActiveDropdown(null)}
      >
        <div className={`w-full flex overflow-hidden ${megaPanel}`}>
          <div className={`w-[220px] shrink-0 p-5 flex flex-col relative overflow-hidden ${megaSidebar}`}>
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-white/30 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <div className="scale-75 origin-left"><ProfilBuildingIcon /></div>
              <h3 className="text-gray-900 font-bold text-[14px] mt-2 mb-1.5 tracking-tight leading-tight">Layanan Publik</h3>
              <p className="text-gray-800/80 text-[11px] leading-relaxed font-medium pr-2">
                Pusat informasi dan administrasi kependudukan untuk warga
              </p>
            </div>
          </div>
          <div className={`flex-1 p-5 grid grid-cols-2 gap-x-5 gap-y-1.5 content-start ${megaBody}`}>
            {layananMenu.map((subItem, idx) => (
              <Link key={idx} to={getRoutePath(subItem.href)} className="nav-mega-menu__link flex items-center gap-2.5 p-2 rounded-[12px] hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all group/item">
                <div className="shrink-0 group-hover/item:scale-105 transition-transform duration-300 scale-75">
                  <ProfilBuildingIcon />
                </div>
                <span className="text-[12px] font-semibold text-gray-700 group-hover/item:text-blue-600 transition-colors leading-tight">
                  {subItem.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mega Menu Dropdown for STATISTIK */}
      <div
        className={`absolute top-full left-1/2 -translate-x-1/2 pt-5 w-[720px] max-w-[95vw] z-50 transition-all duration-300 origin-top ${activeDropdown === 'statistik' ? 'opacity-100 scale-y-100 pointer-events-auto' : 'opacity-0 scale-y-95 pointer-events-none hidden'}`}
        onMouseEnter={() => setActiveDropdown('statistik')}
        onMouseLeave={() => setActiveDropdown(null)}
      >
        <div className={`w-full flex overflow-hidden ${megaPanel}`}>
          <div className={`w-[220px] shrink-0 p-5 flex flex-col relative overflow-hidden ${megaSidebar}`}>
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-white/30 rounded-full blur-2xl" />
            <div className="relative z-10">
              <div className="scale-75 origin-left">
                <StatistikChartIcon />
              </div>
              <h3 className="text-gray-900 font-bold text-[14px] mt-2 mb-1.5 tracking-tight">Statistik</h3>
              <p className="text-gray-800/80 text-[11px] leading-relaxed font-medium pr-2">
                Data kependudukan, bantuan sosial, dan kesehatan wilayah
              </p>
            </div>
          </div>
          <div className={`flex-1 p-5 grid grid-cols-2 gap-x-3 gap-y-1.5 content-start ${megaBody}`}>
            {statistikMenu.map((subItem, idx) => {
              const SubIcon = subItem.icon;
              return (
                <Link
                  key={idx}
                  to={getRoutePath(subItem.href)}
                  className="nav-mega-menu__link flex items-center gap-2.5 p-2 rounded-[12px] hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all group/item"
                >
                  <div className="shrink-0 group-hover/item:scale-105 transition-transform duration-300 scale-75">
                    <SubIcon />
                  </div>
                  <span className="text-[12px] font-semibold text-gray-700 group-hover/item:text-blue-600 transition-colors">
                    {subItem.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};

export default NavMenu;

import Navbar from './Navbar';
import FeaturedCarousel from './FeaturedCarousel';
import QuickAccess from './QuickAccess';
import { useTheme } from '../hooks/useTheme';

const HeroSection = ({ region }) => {
  const { themeDark } = useTheme();
  const regionName = region?.name || 'Kecamatan Cibeureum';
  const curveFill = themeDark ? '#0b0e14' : '#ffffff';

  return (
    <div className="hero-section relative w-full min-h-screen md:h-screen md:min-h-[800px] bg-white overflow-hidden font-sans flex flex-col justify-between">
      <Navbar region={region} />

      {/* Background Image & Overlay */}
      <div className="absolute top-0 left-0 w-full h-full z-0">
        <img
          src="/bg-masjid.jpg"
          onError={(e) => e.currentTarget.src = "https://images.unsplash.com/photo-1548048026-5a1a941d93d3?auto=format&fit=crop&w=1920&q=80"}
          alt="Hero Background"
          className="w-full h-full object-cover object-bottom"
        />
        {/* 50% Black Overlay untuk memberikan efek agak kehitaman sesuai SVG */}
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* Headings */}
      <div className="relative z-10 pt-[55px] md:pt-[70px] text-center text-white px-4 flex flex-col items-center">
        <h1
          className="drop-shadow-lg text-3xl md:text-5xl font-medium tracking-normal text-white"
          style={{
            fontFamily: "'Lora', serif",
            lineHeight: "1.3",
            textAlign: "center"
          }}
        >
          Selamat Datang di<br />{regionName}
        </h1>
        <p className="mt-1 text-[11px] md:text-sm text-gray-200 tracking-wide font-light drop-shadow-md text-center">
          Portal informasi terkini seputar {regionName}.
        </p>
      </div>

      {/* Kurva transisi ke section bawah — putih (light) / blue-dark (dark) */}
      <div className="hero-page-curve absolute bottom-[-1px] left-0 w-full z-10 overflow-hidden leading-none pointer-events-none">
        <svg
          viewBox="0 0 1440 100"
          className="hero-page-curve__svg w-full h-[5vw] min-h-[40px] max-h-[80px] block"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            className="hero-page-curve__path"
            d="M0,100 C434.944,10 720,10 720,10 C1005.06,10 1440,100 1440,100 V150 H0 Z"
            fill={curveFill}
          />
        </svg>
      </div>

      {/* Carousel Layout - Flex 1 to push quick access to bottom */}
      <div className="relative z-20 flex-1 flex flex-col justify-center w-full min-h-[350px] -mt-10 md:-mt-24">
        <FeaturedCarousel />
      </div>

      {/* Quick Access Cards sitting on the curve */}
      <div className="relative z-30 w-full pb-4 md:pb-8 mt-auto">
        <QuickAccess />
      </div>

    </div>
  );
};

export default HeroSection;

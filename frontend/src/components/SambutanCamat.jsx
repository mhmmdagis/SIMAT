import { useEffect, useState } from 'react';
import { useTheme } from '../hooks/useTheme';

const SambutanCamat = () => {
  const { themeDark } = useTheme();

  return (
    <section className="w-full py-12 px-4 md:px-8 mt-6 mb-12 flex justify-center font-sans">
      {/* Main card container - relative, fixed max-width, overflow-visible */}
      <div 
        className={`relative w-full max-w-[1158px] lg:h-[343px] rounded-[24px] overflow-visible flex flex-col justify-between transition-all duration-300
          ${themeDark 
            ? 'bg-[#182232] border border-[rgba(72,96,130,0.35)] shadow-lg' 
            : 'bg-[#EEF2F6] border border-[#DCE3EB] shadow-[0_8px_30px_rgba(33,150,243,0.06)]'
          }`}
      >

        {/* ── CARD BACKGROUND BATIK PATTERN (Desktop) ── */}
        <img
          src="/batik-pattern.png"
          alt=""
          aria-hidden="true"
          className="absolute top-0 left-0 w-[140px] h-[264px] object-cover pointer-events-none rounded-tl-[24px] hidden lg:block"
          style={
            themeDark
              ? { filter: 'invert(1)', opacity: 0.20 }
              : { opacity: 0.55 }
          }
        />

        {/* ── CONTENT WRAPPER ── */}
        <div className="relative z-10 p-6 md:p-10 lg:p-12 lg:pr-[380px] flex flex-col justify-between h-full">
          
          <div>
            {/* Title - styled with Lora serif font, black, larger size, lighter weight */}
            <h2 
              className="text-3xl lg:text-[36px] text-[#212121] mb-5 font-normal tracking-wide" 
              style={{ fontFamily: "'Lora', serif" }}
            >
              Sambutan Camat Cibeureum
            </h2>

            {/* Greeting text - sitting directly on the grey background (no inner white box) */}
            <div className="text-[#555] text-[13px] md:text-[14px] leading-relaxed space-y-4 font-normal max-w-[680px]">
              <p>
                Puji syukur kita panjatkan ke hadirat Allah SWT, Tuhan Yang Maha Esa, atas segala rahmat dan karunia-Nya,
                sehingga kita senantiasa diberikan kesehatan, kekuatan, serta semangat untuk terus memberikan
                pelayanan terbaik kepada masyarakat.
              </p>
              <p>
                Saya mengucapkan selamat datang di website resmi Kecamatan Cibeureum, Kota Tasikmalaya. Website
                ini kami hadirkan sebagai bentuk komitmen dalam meningkatkan kualitas pelayanan publik serta
                mewujudkan keterbukaan informasi kepada masyarakat.
              </p>
            </div>
          </div>

          {/* Leader Badge (Mobile layout) */}
          <div className="lg:hidden mt-6 self-start bg-[#2196F3] text-white py-4 px-8 rounded-tl-xl rounded-tr-xl rounded-br-xl rounded-bl-[60px] relative overflow-hidden shadow-md w-full max-w-[320px]">
            {/* Dot pattern inside the badge */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(circle at 0% 100%, #fff 1.2px, transparent 1.2px), radial-gradient(circle at 100% 0%, #fff 1.2px, transparent 1.2px)',
                backgroundSize: '12px 12px'
              }}
            />
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-0.5">RAHMAN</h3>
              <p className="text-[10px] tracking-wider uppercase opacity-90">
                CAMAT CIBEUREUM
              </p>
            </div>
          </div>
        </div>

        {/* ── LEADER BADGE (Desktop layout - fixed size card sitting at bottom-right center, overlapping Camat's body) ── */}
        <div 
          className="hidden lg:flex absolute bottom-[-16px] right-[360px] w-[520px] bg-[#2196F3] text-white py-4 px-12 rounded-tl-[24px] rounded-tr-[24px] rounded-br-[24px] rounded-bl-[80px] flex-col items-end justify-center z-20 shadow-md"
          style={{ height: '80px' }}
        >
          {/* Dot pattern inside the badge */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 0% 100%, #fff 1.2px, transparent 1.2px), radial-gradient(circle at 100% 0%, #fff 1.2px, transparent 1.2px)',
              backgroundSize: '12px 12px'
            }}
          />
          <div className="relative z-10 text-right pr-2">
            <h3 className="text-xl font-bold tracking-wide leading-none mb-2">RAHMAN</h3>
            <p className="text-[10px] tracking-[0.15em] font-semibold uppercase opacity-90 leading-none">
              CAMAT CIBEUREUM
            </p>
          </div>
        </div>

        {/* ── DESKTOP PHOTO (overflows top, sits behind badge but in front of card bg) ── */}
        <div className="hidden lg:block absolute bottom-0 right-6 w-[320px] h-[385px] z-10 pointer-events-none overflow-visible">
          <img
            src="/camat-photo.png"
            alt="Camat Cibeureum"
            className="w-full h-full object-contain object-bottom pointer-events-auto"
          />
        </div>

        {/* ── MOBILE PHOTO (inside flow, below card content) ── */}
        <div className="block lg:hidden relative mt-6 mx-auto w-[200px] h-[240px] z-10">
          <img
            src="/camat-photo.png"
            alt="Camat Cibeureum"
            className="w-full h-full object-contain object-bottom"
          />
        </div>

      </div>
    </section>
  );
};

export default SambutanCamat;

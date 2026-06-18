import { ArrowRight, Heart, MessageCircle, Share2 } from 'lucide-react';

const LinkTerkaitSosmed = () => {
  const kelurahanList = [
    "CIAKAR", "CIHERANG", "KOTABARU", "SETIAJAYA", 
    "SETIARATU", "MARGABAKTI", "AWIPARI", "KERSANAGARA", "SETIANAGARA"
  ];

  const instagramUsername = 'kec.cibeureum';
  const instagramUrl = 'https://www.instagram.com/kec.cibeureum';

  return (
    <section className="w-full py-12 px-4 md:px-8 bg-white flex justify-center font-sans">
      <div className="w-full max-w-[1100px] flex flex-col lg:flex-row gap-10 xl:gap-16">
        
        {/* Left Column: Link Terkait */}
        <div className="flex-1">
          <h2 className="text-2xl md:text-3xl text-[#222] font-medium mb-6" style={{ fontFamily: "'Lora', serif" }}>
            Link Terkait
          </h2>

          {/* 4 Main Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {/* Card 1: Portal Kota Tasikmalaya */}
            <a href="https://portal.tasikmalayakota.go.id/" target="_blank" rel="noreferrer" className={`border border-gray-300 rounded-xl p-5 flex flex-col items-center justify-center text-center hover:border-[#2196F3] hover:shadow-md transition-all min-h-[130px]`}>
              <div className="w-16 h-16 mb-3 flex items-center justify-center">
                <img src="/Tasikmalaya-logo.png" alt="Logo Kecamatan" className="w-full h-full object-contain" />
              </div>
              <h4 className="text-[13px] font-bold text-[#222] mb-1">Portal Kota Tasikmalaya</h4>
              <p className="text-[11px] text-gray-500">Portal Resmi Pemerintah Kota Tasikmalaya</p>
            </a>
            
            {/* Card 2: JDIH */}
            <a href="https://jdihn.go.id/" target="_blank" rel="noreferrer" className={`border border-gray-300 rounded-xl p-5 flex flex-col items-center justify-center text-center hover:border-[#2196F3] hover:shadow-md transition-all min-h-[130px]`}>
              <div className="w-full max-w-[180px] h-16 mb-3 flex items-center justify-center">
                <img src="/jdih-logo.png" alt="Logo JDIH" className="w-full h-full object-contain" />
              </div>
              <h4 className="text-[13px] font-bold text-[#222] mb-1">JDIH</h4>
              <p className="text-[11px] text-gray-500">Jaringan Dokumentasi dan Informasi Hukum</p>
            </a>

            {/* Card 3: Open Data */}
            <a href="https://opendata.tasikmalayakota.go.id/" target="_blank" rel="noreferrer" className={`border border-gray-300 rounded-xl p-5 flex flex-col items-center justify-center text-center hover:border-[#2196F3] hover:shadow-md transition-all min-h-[130px]`}>
              <div className="w-full max-w-[180px] h-16 mb-3 flex items-center justify-center">
                <img src="/opendata-logo.png" alt="Logo Open Data" className="w-full h-full object-contain" />
              </div>
              <h4 className="text-[13px] font-bold text-[#222] mb-1">Open Data</h4>
              <p className="text-[11px] text-gray-500">Portal Data Terbuka Kota Tasikmalaya</p>
            </a>

            {/* Card 4: Diskominfo */}
            <a href="https://diskominfo.tasikmalayakota.go.id/" target="_blank" rel="noreferrer" className={`border border-gray-300 rounded-xl p-5 flex flex-col items-center justify-center text-center hover:border-[#2196F3] hover:shadow-md transition-all min-h-[130px]`}>
              <div className="w-full max-w-[160px] h-16 mb-3 flex items-center justify-center">
                <img src="/diskominfo-logo.png" alt="Logo Diskominfo" className="w-full h-full object-contain" />
              </div>
              <h4 className="text-[13px] font-bold text-[#222] mb-1">Diskominfo</h4>
              <p className="text-[11px] text-gray-500">Dinas Komunikasi dan Informatika Kota Tasikmalaya</p>
            </a>
          </div>

          <hr className="border-gray-200 mb-6" />

          {/* Kelurahan Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {kelurahanList.map((kelurahan, idx) => (
              <a key={idx} href="#" className={`border border-gray-300 rounded-xl px-3 py-2.5 flex items-center gap-3 hover:border-[#2196F3] hover:shadow-sm transition-all group`}>
                 <div className="w-7 h-7 flex-shrink-0 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <img src="/Tasikmalaya-logo.png" alt="Logo" className="w-full h-full object-contain" />
                 </div>
                 <span className={`text-[13px] font-bold text-[#222] group-hover:text-[#2196F3] transition-colors`}>{kelurahan}</span>
               </a>
            ))}
          </div>
        </div>

        {/* Right Column: Sosial Media */}
        <div className="w-full lg:w-[320px] xl:w-[360px]">
          <h2 className="text-2xl md:text-3xl text-[#222] font-medium mb-6" style={{ fontFamily: "'Lora', serif" }}>
            Sosial Media
          </h2>
          
          <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] p-5 border border-gray-100">
            {/* Header Profile */}
            <div className="text-center mb-4">
              <h4 className="text-[13px] font-bold text-[#222]">@{instagramUsername}</h4>
              <p className="text-[11px] text-gray-500 mt-1">Kecamatan Cibeureum</p>
              <p className="text-[10px] text-gray-400 mt-1">Follow untuk update terbaru</p>
            </div>

            <a href={instagramUrl} target="_blank" rel="noreferrer" className={`bg-[#2196F3] text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-blue-600 transition-colors w-full mb-4`}>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.204-.012 3.584-.07 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1 1 12.324 0 6.162 6.162 0 0 1-12.324 0zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.965-10.322a1.44 1.44 0 1 1 2.881.001 1.44 1.44 0 0 1-2.881-.001z"/>
              </svg>
              Follow on Instagram
            </a>

            {/* Instagram Gallery Grid */}
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((item) => (
                <a 
                  key={item}
                  href={instagramUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="aspect-square bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 rounded-lg overflow-hidden hover:opacity-80 transition-opacity relative group cursor-pointer"
                >
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.204-.012 3.584-.07 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/>
                    </svg>
                  </div>
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-xs font-semibold">View on Instagram</span>
                  </div>
                </a>
              ))}
            </div>

            {/* View More Link */}
            <a href={instagramUrl} target="_blank" rel="noreferrer" className="text-center text-[12px] text-[#2196F3] font-semibold mt-4 hover:underline block">
              Lihat Semua Post →
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};

export default LinkTerkaitSosmed;

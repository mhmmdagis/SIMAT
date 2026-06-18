
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Artikel = () => {
  return (
    <section className="w-full py-16 px-4 md:px-8 bg-[#F5F5F5] flex justify-center font-sans">
      <div className="w-full max-w-[1200px]">
        {/* Section Title */}
        <h2 className="text-3xl md:text-4xl text-[#222] font-medium mb-8 drop-shadow-sm" style={{ fontFamily: "'Lora', serif" }}>
          Artikel
        </h2>

        {/* Artikel Hero Card */}
        <div className="w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden relative group cursor-pointer shadow-md">
          {/* Background Image */}
          <div className="absolute inset-0 bg-slate-800">
            <img 
              src="https://images.unsplash.com/photo-1577415124269-b9140d11a3b4?auto=format&fit=crop&q=80&w=1200" 
              alt="Artikel Utama" 
              className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700" 
            />
          </div>
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
          
          {/* Content */}
          <div className="absolute inset-0 p-6 md:p-10 flex flex-col justify-end">
            <h3 className="text-2xl md:text-4xl font-bold text-white mb-2 leading-tight">
              Musrenbang Tingkat Kelurahan Indihiang
            </h3>
            <p className="text-sm md:text-base text-gray-300 font-medium mb-4">
              Rabu, 24 Jul 2024
            </p>
            <p className="text-sm md:text-base text-gray-300 line-clamp-2 md:line-clamp-3 mb-6 max-w-4xl leading-relaxed">
              Rabu, 08 Januari 2025 Pelaksanaan Musrenbang Tingkat Kelurahan Indihiang bertempat di Gor Kelurahan, dengan tema "Percepatan Pertumbuhan Ekonomi dan Peningkatan Pelayanan Dasar Untuk Kemajuan dan Kesejahteraan Masyarakat"
            </p>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button className={`bg-[#2196F3] text-white px-6 py-3 rounded-lg text-sm font-semibold hover:bg-blue-600 transition-colors w-max`}>
                Baca Selengkapnya
              </button>
              
              {/* Pagination */}
              <div className="flex items-center gap-4 text-white">
                <button className="hover:text-gray-300 transition-colors">
                  <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
                </button>
                <span className="text-base md:text-lg font-medium">1 Dari 4</span>
                <button className="hover:text-gray-300 transition-colors">
                  <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Artikel;


const CTABanner = () => {
  return (
    <section className="w-full py-12 px-4 md:px-8 bg-white flex justify-center font-sans">
      <div className={`w-full max-w-[1200px] bg-[#2196F3] rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between p-12 md:p-20 min-h-[320px] shadow-lg`}>
        
        {/* Latar Belakang Pola Titik (Dot Pattern) */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#BBDEFB 3px, transparent 3px)',
            backgroundSize: '30px 30px',
            backgroundPosition: '0 0'
          }}
        ></div>
        
        {/* Konten Kiri */}
        <div className="relative z-10 text-white flex flex-col items-start max-w-xl">
          {/* Badge */}
          <img src="/lapor.png" alt="Lapor Badge" className="mb-6 h-12" />

          {/* Judul */}
          <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-wide" style={{ fontFamily: "'Lora', serif" }}>
            Ingin Melapor Keluhan yang anda temukan? Buat Pengaduan anda pada layanan publik SP4N-Lapor
          </h2>

          {/* Tombol */}
          <a
            href="https://www.lapor.go.id/"
            target="_blank"
            rel="noopener noreferrer"
            className={`bg-yellow-400 text-gray-800 font-bold py-3 px-6 rounded-xl hover:bg-yellow-500 hover:shadow-lg transition-all transform hover:-translate-y-1 flex items-center gap-2 mt-4`}
          >
            Buat Pengaduan Sekarang
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>

        {/* Ilustrasi Kanan */}
        <div className="relative z-10 hidden md:flex items-center justify-center flex-1 ml-24">
          <img src="/amico.png" alt="Amico Illustration" className="w-full max-w-sm h-auto object-contain" />
        </div>
        
      </div>
    </section>
  );
};

export default CTABanner;

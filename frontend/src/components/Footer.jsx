const Footer = () => {
  return (
    <footer className="bg-[#2196F3] text-white pt-10 pb-6 font-sans mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          
          {/* Kolom Kiri: Logo & Info Kontak */}
          <div className="flex flex-col space-y-6">
            {/* Box Logo Putih sesuai SVG */}
            <div className="bg-white rounded-[14px] p-3 flex items-center gap-3 w-fit shadow-md transform hover:-translate-y-1 transition-transform">
              <div className="w-9 h-9 rounded-full flex items-center justify-center overflow-hidden bg-gray-100">
                <img src="/Tasikmalaya-logo.png" alt="Logo Tasikmalaya" className="w-full h-full object-contain" />
              </div>
              <div>
                <h3 className="text-[#212121] font-bold text-[14px] leading-tight uppercase tracking-wide">Kecamatan Cibeureum</h3>
                <p className="text-gray-500 text-[10px] font-medium">Kota Tasikmalaya</p>
              </div>
            </div>

            <div className="space-y-4 text-[#F5F5F5]">
              <div>
                <h4 className="font-bold text-white mb-1.5 text-base">Alamat</h4>
                <p className="text-[13px] leading-relaxed opacity-90">
                  Jl. Letjend Mashudi, Setiajaya, Kec. Cibeureum<br />
                  Kota Tasikmalaya, Jawa Barat 46196
                </p>
                {/* Link Google Maps sesuai SVG */}
                <a 
                  href="https://maps.app.goo.gl/RyJPQeZSY7EN5Z197" 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex mt-2.5 text-white font-semibold hover:text-blue-200 transition-colors text-[12px] items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full hover:bg-white/20"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Buka di Google Maps
                </a>
              </div>
              
              <div>
                <h4 className="font-bold text-white mb-1.5 text-base">Kontak Kami</h4>
                <div className="space-y-1.5 opacity-90">
                  <p className="text-[13px] flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    (0265) XXXXXX
                  </p>
                  <p className="text-[13px] flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    kecamatan.cibeureum@tasikmalayakota.go.id
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Tengah: Menu Navigasi */}
          <div className="md:pl-8">
            <h3 className="text-base font-bold mb-4 font-serif tracking-wide border-b-2 border-white/30 pb-1.5 inline-block">Menu Pintas</h3>
            <ul className="space-y-2.5">
              {[
                { label: 'Beranda', href: '/' },
                { label: 'Profil Kecamatan', href: '/profil' },
                { label: 'Potensi Wilayah', href: '/potencies' },
                { label: 'Berita & Artikel', href: '/news' },
                { label: 'Sarana Prasarana', href: '/infrastructures' },
                { label: 'Layanan Publik', href: '/layanan' },
              ].map((item, index) => (
                <li key={index}>
                  <a href={item.href} className="text-[#F5F5F5] hover:text-white hover:translate-x-1 transition-all flex items-center gap-2.5 text-[12px] font-medium">
                    <svg className="w-2.5 h-2.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom Kanan: Waktu Operasional & Sosial Media */}
          <div>
             <h3 className="text-base font-bold mb-4 font-serif tracking-wide border-b-2 border-white/30 pb-1.5 inline-block">Jam Pelayanan</h3>
             <ul className="space-y-3 text-[13px] text-[#F5F5F5]">
               <li className="flex justify-between border-b border-white/10 pb-2.5">
                 <span className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    Senin - Kamis
                 </span>
                 <span className="font-bold text-white">08:00 - 15:00 WIB</span>
               </li>
               <li className="flex justify-between border-b border-white/10 pb-2.5">
                 <span className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    Jumat
                 </span>
                 <span className="font-bold text-white">08:00 - 14:00 WIB</span>
               </li>
               <li className="flex justify-between pb-2 text-white/70">
                 <span className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Sabtu - Minggu
                 </span>
                 <span className="font-bold text-red-200">Tutup / Libur</span>
               </li>
             </ul>

             <div className="mt-6">
               <h3 className="text-[14px] font-bold mb-3 font-serif">Ikuti Kami</h3>
               <div className="flex gap-2.5">
                 {/* Icons placeholder using simple SVGs for FB, IG, YT */}
                 <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white hover:text-[#2196F3] transition-all transform hover:scale-110 shadow-lg border border-white/20">
                   <span className="sr-only">Facebook</span>
                   <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
                 </a>
                 <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white hover:text-[#2196F3] transition-all transform hover:scale-110 shadow-lg border border-white/20">
                   <span className="sr-only">Instagram</span>
                   <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37zm1.5-4.87h.01M6.5 6.5h11A5 5 0 0122 11.5v11a5 5 0 01-5 5h-11a5 5 0 01-5-5v-11a5 5 0 015-5z"/></svg>
                 </a>
                 <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white hover:text-[#2196F3] transition-all transform hover:scale-110 shadow-lg border border-white/20">
                   <span className="sr-only">YouTube</span>
                   <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75a29 29 0 00.46 5.33 2.78 2.78 0 001.94 2C5.12 19.5 12 19.5 12 19.5s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.33 29 29 0 00-.46-5.33zM9.75 15.02V8.48l5.25 3.27-5.25 3.27z"/></svg>
                 </a>
               </div>
             </div>
          </div>
        </div>

        {/* Garis Pembatas & Copyright Bottom */}
        <div className="border-t border-white/20 pt-6 mt-4 text-center flex flex-col md:flex-row md:justify-between items-center text-[12px] text-[#F5F5F5]">
          <p>&copy; {new Date().getFullYear()} Kecamatan Cibeureum, Kota Tasikmalaya. Hak Cipta Dilindungi.</p>
          <div className="mt-4 md:mt-0 flex gap-6 font-medium">
            <a href="#" className="hover:text-white hover:underline transition-all">Kebijakan Privasi</a>
            <a href="#" className="hover:text-white hover:underline transition-all">Syarat & Ketentuan</a>
            <a href="#" className="hover:text-white hover:underline transition-all">Peta Situs</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import { useState, useMemo, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Users, Heart } from 'lucide-react';
import { api } from '../lib/api';

// Custom SVG component representing the formal Indonesian government PNS avatar
const FormalRedAvatar = () => (
  <div className="w-full h-full bg-[#E53E3E] relative overflow-hidden flex items-center justify-center">
    <svg className="w-full h-[90%] mt-3 text-white fill-current" viewBox="0 0 24 24">
      <path d="M12 2C9.8 2 8 3.8 8 6C8 7.3 8.7 8.5 9.8 9.2C7.5 10 6 12 6 14.5V17H18V14.5C18 12 16.5 10 14.2 9.2C15.3 8.5 16 7.3 16 6C16 3.8 14.2 2 12 2Z" fill="#FEE2E2" />
      <path d="M6 17H18V22H6V17Z" fill="#1E293B" />
      <path d="M10 17L12 20L14 17H10Z" fill="#FFFFFF" />
      <path d="M11.5 17L12 22L12.5 17H11.5Z" fill="#E53E3E" />
      <path d="M6 17L9.5 20.5L9.5 22H6V17ZM18 17L14.5 20.5L14.5 22H18V17Z" fill="#0F172A" />
    </svg>
  </div>
);

const FormalRedFemaleAvatar = () => (
  <div className="w-full h-full bg-[#E53E3E] relative overflow-hidden flex items-center justify-center">
    <svg className="w-full h-[90%] mt-3 text-white fill-current" viewBox="0 0 24 24">
      <path d="M12 2C8.5 2 7 4 7 7.5C7 9.5 7.5 11 8.5 12C7 13 6 15 6 17.5V20H18V17.5C18 15 17 13 15.5 12C16.5 11 17 9.5 17 7.5C17 4 15.5 2 12 2Z" fill="#FFFFFF" />
      <path d="M12 4.5C10.5 4.5 9.5 5.5 9.5 7C9.5 8.5 10.5 9.5 12 9.5C13.5 9.5 14.5 8.5 14.5 7C14.5 5.5 13.5 4.5 12 4.5Z" fill="#FEE2E2" />
      <path d="M7 17.5H17V22H7V17.5Z" fill="#1E293B" />
      <path d="M10 17.5L12 20L14 17.5H10Z" fill="#F1F5F9" />
    </svg>
  </div>
);

export default function LembagaKecamatan({ region }) {
  const [activeSubTab, setActiveSubTab] = useState('pemerintah');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [members, setMembers] = useState({ pemerintah: [], masyarakat: [] });
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 6;

  const bgPrimaryClass = 'bg-[#2196F3]';
  const hoverBgPrimaryClass = 'hover:bg-[#1976D2]';

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setLoading(true);
        const [pemRes, masRes] = await Promise.all([
          api.get('/public/organization-members', { params: { type: 'pemerintah' } }),
          api.get('/public/organization-members', { params: { type: 'masyarakat' } }),
        ]);
        setMembers({
          pemerintah: pemRes.data?.data ?? [],
          masyarakat: masRes.data?.data ?? [],
        });
      } catch (err) {
        console.error('Gagal memuat anggota lembaga:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, [region?.id]);

  const activeMembers = useMemo(() => members[activeSubTab] || [], [members, activeSubTab]);

  const filteredMembers = useMemo(() => {
    if (!searchQuery.trim()) return activeMembers;
    return activeMembers.filter(m =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.position.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [activeMembers, searchQuery]);

  const totalItems = filteredMembers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

  const paginatedMembers = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredMembers.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredMembers, currentPage]);

  const startItemIdx = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItemIdx = Math.min(currentPage * itemsPerPage, totalItems);

  const typeLabel = region?.type === 'desa' ? 'Kelurahan' : 'Kecamatan';
  const tabPemerintahLabel = `Pemerintahan ${typeLabel}`;
  const tabMasyarakatLabel = `Lembaga Masyarakat ${typeLabel}`;
  const titleLabel = activeSubTab === 'pemerintah' ? `Pemerintah ${typeLabel}` : `Lembaga Masyarakat ${typeLabel}`;
  const descriptionLabel = activeSubTab === 'pemerintah' ? `pemerintah ${typeLabel.toLowerCase()}` : 'lembaga kemasyarakatan';

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="w-8 h-8 border-3 border-[#2196F3] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 font-sans">

      {/* Category Pills Toggle */}
      <div className="flex justify-center mb-10">
        <div className="inline-flex p-1 bg-slate-100/90 rounded-full border border-slate-200/50 shadow-inner">
          <button
            onClick={() => { setActiveSubTab('pemerintah'); setSearchQuery(''); setCurrentPage(1); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer ${
              activeSubTab === 'pemerintah'
                ? `${bgPrimaryClass} text-white shadow-md`
                : 'text-slate-600 hover:text-slate-900 bg-transparent hover:bg-slate-200/50'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{tabPemerintahLabel}</span>
          </button>
          <button
            onClick={() => { setActiveSubTab('masyarakat'); setSearchQuery(''); setCurrentPage(1); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer ${
              activeSubTab === 'masyarakat'
                ? `${bgPrimaryClass} text-white shadow-md`
                : 'text-slate-600 hover:text-slate-900 bg-transparent hover:bg-slate-200/50'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>{tabMasyarakatLabel}</span>
          </button>
        </div>
      </div>

      {/* Title */}
      <h3 className="text-xl md:text-2xl font-black text-slate-800 mb-5 leading-tight select-none">
        {titleLabel}
      </h3>

      {/* Search Bar */}
      <div className="relative w-full mb-6">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama atau jabatan..."
          className="w-full border border-slate-200 rounded-xl py-3.5 pl-5 pr-28 text-sm outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all bg-white text-slate-700 placeholder:text-slate-400/80 shadow-sm"
        />
        <button className={`absolute right-2 top-2 bottom-2 px-6 rounded-lg text-xs font-bold text-white transition-all ${bgPrimaryClass} ${hoverBgPrimaryClass} cursor-pointer flex items-center justify-center gap-1.5 shadow-sm active:scale-95`}>
          <Search className="w-3.5 h-3.5" />
          <span>Cari</span>
        </button>
      </div>

      {/* Summary Counter */}
      <p className="text-[13px] md:text-sm text-slate-600 mb-6 select-none leading-relaxed">
        Terdapat <strong className="font-extrabold text-slate-800">{totalItems} Anggota</strong> yang ada di lingkup {typeLabel} {region?.name || ''} Tasikmalaya
      </p>

      {/* Empty State */}
      {paginatedMembers.length === 0 && !searchQuery && (
        <div className="py-16 text-center text-gray-500 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 mb-8">
          <p className="text-sm font-medium text-gray-600 mb-1">Data Belum Tersedia</p>
          <p className="text-xs text-gray-400 max-w-xs mx-auto">
            Data anggota lembaga belum diisi. Silakan login sebagai super admin kecamatan untuk mengisi data.
          </p>
        </div>
      )}

      {/* Members Grid */}
      {paginatedMembers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {paginatedMembers.map((member) => (
            <div
              key={member.id}
              className="bg-white border border-slate-200/70 rounded-2xl p-5 flex items-center gap-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 select-none group"
            >
              {/* Avatar */}
              <div className="relative w-[76px] h-[76px] shrink-0 rounded-full border-4 border-red-500 overflow-hidden shadow-inner group-hover:scale-105 transition-transform duration-300 bg-red-600 flex items-center justify-center">
                {member.photo ? (
                  <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
                ) : (
                  member.gender === 'female' ? <FormalRedFemaleAvatar /> : <FormalRedAvatar />
                )}
              </div>

              {/* Member Details */}
              <div className="flex-1 min-w-0">
                <span className="text-[10px] md:text-[10.5px] font-extrabold tracking-wider text-slate-400 uppercase leading-snug block mb-1">
                  {member.position}
                </span>
                <h4 className="text-sm font-black text-slate-800 leading-snug truncate">
                  {member.name}
                </h4>
              </div>
            </div>
          ))}
        </div>
      ) : searchQuery ? (
        <div className="py-16 text-center text-gray-500 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 mb-8">
          <p className="text-sm font-medium text-gray-600 mb-1">Tidak Ada Anggota Ditemukan</p>
          <p className="text-xs text-gray-400 max-w-xs mx-auto">
            Anggota dengan kata kunci "{searchQuery}" tidak ditemukan pada kategori ini.
          </p>
        </div>
      ) : null}

      {/* Pagination */}
      {totalItems > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-5 border-t border-slate-200/80">
          <span className="text-xs md:text-sm text-slate-500 font-medium select-none">
            Menampilkan {startItemIdx}-{endItemIdx} {descriptionLabel} dari total {totalItems}
          </span>
          <div className="flex items-center gap-2 select-none">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className={`w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 transition-all duration-200 cursor-pointer ${
                currentPage === 1 ? 'opacity-40 cursor-not-allowed bg-slate-50' : 'hover:bg-slate-100 hover:text-slate-800 shadow-sm active:scale-95'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className={`w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 transition-all duration-200 cursor-pointer ${
                currentPage === totalPages ? 'opacity-40 cursor-not-allowed bg-slate-50' : 'hover:bg-slate-100 hover:text-slate-800 shadow-sm active:scale-95'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

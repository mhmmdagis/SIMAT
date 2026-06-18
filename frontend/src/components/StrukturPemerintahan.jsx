import { useState, useEffect } from 'react';
import { MapPin, Layout, List } from 'lucide-react';
import { api } from '../lib/api';

const LEVEL_LABELS = {
  head: 'Kepala / Pimpinan',
  secretary: 'Sekretaris',
  subag: 'Sub Bagian',
  kasi: 'Kepala Seksi',
  functional: 'Jabatan Fungsional',
};

const getAparaturPhoto = (name, imgUrl) => {
  if (imgUrl) return imgUrl;
  if (name.includes('Wahyudi')) {
    return 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120&h=120';
  }
  if (name.includes('Siti Aminah')) {
    return 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120';
  }
  if (name.includes('Rudi Hartono')) {
    return 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120';
  }
  if (name.includes('Maya Puspa')) {
    return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120&h=120';
  }
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=005CAF&color=fff`;
};

export default function StrukturPemerintahan({ region }) {
  const [viewMode, setViewMode] = useState('chart'); // 'chart' or 'list'
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);

  const bgPrimaryClass = 'bg-[#2196F3]';
  const textPrimaryClass = 'text-[#2196F3]';

  useEffect(() => {
    const fetchStructures = async () => {
      try {
        setLoading(true);
        const res = await api.get('/public/government-structures');
        if (res.data?.data) {
          setStructures(res.data.data);
        }
      } catch (err) {
        console.error('Gagal memuat struktur pemerintahan:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStructures();
  }, [region?.id]);

  // Kelompokkan berdasarkan level
  const getByLevel = (level) => structures.filter((s) => s.level === level);
  const headItems = getByLevel('head');
  const secretaryItems = getByLevel('secretary');
  const subagItems = getByLevel('subag');
  const kasiItems = getByLevel('kasi');
  const functionalItems = getByLevel('functional');

  const isEmpty = structures.length === 0;

  return (
    <div className="p-4 md:p-6">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100 pb-4 mb-4 gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-1.5 h-5 ${bgPrimaryClass} rounded-full`} />
            <h2 className="text-lg md:text-xl font-bold text-gray-900 font-serif">Struktur Pemerintahan</h2>
          </div>
          <p className="text-xs text-gray-500 font-sans">
            Bagan struktur organisasi pemerintahan {region?.name || ''} Kabupaten Tasikmalaya.
          </p>
        </div>
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#2196F3]/10 ${textPrimaryClass}`}>
          <MapPin className="w-3 h-3" />
          <span>Informasi Resmi 2026</span>
        </div>
      </div>

      {loading && (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 border-3 border-[#2196F3] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && isEmpty && (
        <div className="py-16 text-center text-gray-500 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-sm font-medium text-gray-600 mb-1">Data Belum Tersedia</p>
          <p className="text-xs text-gray-400 max-w-xs mx-auto">
            Struktur pemerintahan belum diisi. Silakan login sebagai super admin kecamatan untuk mengisi data.
          </p>
        </div>
      )}

      {!loading && !isEmpty && (
        <>
          {/* View Mode Toggle */}
          <div className="flex gap-2 mb-4 border-b border-gray-100 pb-3">
            <button
              onClick={() => setViewMode('chart')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                viewMode === 'chart' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Layout className="w-3 h-3" />
              <span>Bagan</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                viewMode === 'list' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <List className="w-3 h-3" />
              <span>Daftar</span>
            </button>
          </div>

          {/* BAGAN VIEW */}
          {viewMode === 'chart' && (
            <div className="w-full overflow-x-auto border border-slate-200 p-4 md:p-6 flex justify-center bg-gray-50/20">
              <div className="flex flex-col items-center gap-0 min-w-[600px]">

                {/* HEAD */}
                {headItems.map((item) => (
                  <div key={item.id} className="flex flex-col items-center">
                    <StructureCard item={item} />
                    {(secretaryItems.length > 0 || kasiItems.length > 0 || functionalItems.length > 0) && (
                      <div className="w-0.5 h-6 bg-gray-800" />
                    )}
                  </div>
                ))}

                {/* SECRETARY ROW */}
                {secretaryItems.length > 0 && (
                  <div className="flex flex-col items-center">
                    <div className="flex gap-6 items-start">
                      {secretaryItems.map((item) => (
                        <div key={item.id} className="flex flex-col items-center">
                          <StructureCard item={item} compact />
                          {subagItems.length > 0 && (
                            <>
                              <div className="w-0.5 h-6 bg-gray-800" />
                              <div className="flex gap-4">
                                {subagItems.map((sub) => (
                                  <div key={sub.id} className="flex flex-col items-center">
                                    <div className="w-0.5 h-4 bg-gray-800" />
                                    <StructureCard item={sub} compact small />
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                    {kasiItems.length > 0 && <div className="w-0.5 h-6 bg-gray-800" />}
                  </div>
                )}

                {/* KASI ROW */}
                {kasiItems.length > 0 && (
                  <div className="flex flex-col items-center">
                    <div className="flex gap-3 items-start flex-wrap justify-center">
                      {kasiItems.map((item) => (
                        <div key={item.id} className="flex flex-col items-center">
                          <div className="w-0.5 h-4 bg-gray-800" />
                          <StructureCard item={item} compact small />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* FUNCTIONAL ROW */}
                {functionalItems.length > 0 && (
                  <div className="flex flex-col items-center mt-4">
                    <div className="border-t border-dashed border-gray-400 w-full mb-3" />
                    <p className="text-[9px] uppercase tracking-widest text-gray-400 font-bold mb-2">Jabatan Fungsional</p>
                    <div className="flex gap-3 flex-wrap justify-center">
                      {functionalItems.map((item) => (
                        <StructureCard key={item.id} item={item} compact small />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* LIST VIEW */}
          {viewMode === 'list' && (
            <div className="flex flex-col gap-4">
              {Object.entries(LEVEL_LABELS).map(([level, label]) => {
                const items = getByLevel(level);
                if (items.length === 0) return null;
                return (
                  <div key={level}>
                    <p className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 mb-2">{label}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {items.map((item) => (
                        <div key={item.id} className="bg-white border-2 border-black p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full border border-black overflow-hidden bg-slate-50 shrink-0">
                            <img
                              src={getAparaturPhoto(item.name, item.image)}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-extrabold tracking-wider text-slate-800 uppercase block mb-1">{item.title}</span>
                            <h4 className="text-sm font-bold text-black truncate">{item.name}</h4>
                            {item.nip && <p className="text-xs text-slate-500 mt-0.5 font-mono">NIP. {item.nip}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Footer Notice */}
      <div className="mt-6 p-3.5 bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed font-sans">
        <strong>Pemberitahuan:</strong> Bagan di atas mereproduksi struktur organisasi pemerintahan {region?.name || ''} secara resmi. Nama, gelar, dan NIP merujuk pada data pejabat definitif yang bertugas saat ini.
      </div>
    </div>
  );
}

function StructureCard({ item, compact = false, small = false }) {
  const width = small ? 'w-[150px]' : compact ? 'w-[190px]' : 'w-[200px]';
  const titleSize = small ? 'text-[8.5px]' : 'text-[10px]';
  const nameSize = small ? 'text-[9.5px]' : 'text-[11px]';
  const nipSize = small ? 'text-[8px]' : 'text-[9.5px]';

  return (
    <div className={`${width} bg-white border-2 border-black flex flex-col font-sans text-black shadow-sm`}>
      <div className={`border-b-2 border-black flex items-center justify-center font-extrabold ${titleSize} tracking-wider uppercase text-center bg-gray-50/10 px-1 py-2`}>
        {item.title}
      </div>
      <div className="flex flex-col justify-center items-center px-2 py-3.5 text-center">
        {/* Photo avatar */}
        <div className="w-12 h-12 rounded-full border border-black overflow-hidden mb-2 shadow-xs shrink-0 bg-slate-50 flex items-center justify-center">
          <img
            src={getAparaturPhoto(item.name, item.image)}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className={`${nameSize} font-bold tracking-tight`}>{item.name}</div>
        {item.nip && <div className={`${nipSize} font-medium tracking-wide mt-0.5 text-gray-500`}>NIP. {item.nip}</div>}
      </div>
    </div>
  );
}

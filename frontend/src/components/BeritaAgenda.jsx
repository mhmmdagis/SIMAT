import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ChevronDown, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { formatNewsDateShort, newsExcerpt } from '../lib/newsUtils';
import { getRoutePath } from '../lib/tenant';

// ── Sample agenda data (placeholder until backend ready) ──────────────────────
const SAMPLE_AGENDA = [
  {
    id: 1,
    title: 'Musrenbang Tingkat Kelurahan',
    time: '08:00 - 12:00 WIB',
    type: 'Agenda Offline | Umum',
    status: 'berlangsung',
    statusLabel: 'Sedang Berlangsung',
  },
  {
    id: 2,
    title: 'Sosialisasi Program UMKM Kelurahan',
    time: '13:00 - 15:00 WIB',
    type: 'Agenda Offline | Umum',
    status: 'belum',
    statusLabel: 'Belum Dimulai',
  },
  {
    id: 3,
    title: 'Rapat Koordinasi Aparat Kelurahan',
    time: '09:00 - 11:00 WIB',
    type: 'Agenda Online | Internal',
    status: 'selesai',
    statusLabel: 'Selesai',
  },
];

const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_LABELS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function getWeekDays(baseDate) {
  // Mon-Sun of current week
  const d = new Date(baseDate);
  const day = d.getDay(); // 0=Sun
  const monday = new Date(d);
  monday.setDate(d.getDate() - ((day + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + i);
    return { label: DAY_LABELS[dt.getDay()], date: dt.getDate(), fullDate: dt };
  });
}

// ── Agenda sidebar component ──────────────────────────────────────────────────
const AgendaSidebar = ({ region }) => {
  const today = useMemo(() => new Date(), []);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDayIdx, setSelectedDayIdx] = useState(() => {
    const d = new Date();
    return (d.getDay() + 6) % 7; // Mon=0
  });

  const baseDate = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [today, weekOffset]);

  const weekDays = useMemo(() => getWeekDays(baseDate), [baseDate]);

  const currentMonth = useMemo(() => {
    const d = weekDays[selectedDayIdx]?.fullDate ?? baseDate;
    return `${MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`;
  }, [weekDays, selectedDayIdx, baseDate]);

  const todayIdx = useMemo(() => {
    if (weekOffset !== 0) return -1;
    return (today.getDay() + 6) % 7;
  }, [today, weekOffset]);

  // Status badge colors
  const statusStyle = (status) => {
    if (status === 'berlangsung')
      return { badge: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' };
    if (status === 'belum')
      return { badge: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' };
    return { badge: 'bg-gray-100 text-gray-500', dot: 'bg-gray-400' };
  };

  return (
    <div className="w-full lg:w-[320px] xl:w-[340px] bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden shrink-0">

      {/* ── Blue header ── */}
      <div className="relative p-5 pb-6 text-white overflow-hidden" style={{ background: '#42A5F5' }}>
        {/* Decorative swirl ornament (right side) */}
        <div className="absolute right-0 top-0 h-full w-28 pointer-events-none select-none flex items-center justify-end overflow-hidden">
          <svg viewBox="0 0 120 200" className="h-full w-auto opacity-20" fill="white" xmlns="http://www.w3.org/2000/svg">
            <path d="M100,10 C60,10 20,40 20,80 C20,120 60,130 80,110 C100,90 90,60 70,60 C50,60 40,80 55,90 C65,96 78,85 72,75 C66,65 52,70 52,80" stroke="white" strokeWidth="8" fill="none" strokeLinecap="round"/>
            <path d="M110,60 C80,55 55,70 50,95 C45,120 65,140 90,130 C110,122 118,100 105,88 C92,76 72,82 70,95 C68,108 80,115 88,108" stroke="white" strokeWidth="7" fill="none" strokeLinecap="round"/>
            <path d="M115,120 C85,112 60,125 55,150 C50,170 68,185 90,178 C108,172 115,155 104,145" stroke="white" strokeWidth="6" fill="none" strokeLinecap="round"/>
          </svg>
        </div>

        {/* Logo - directly on blue background, no white box */}
        <div className="relative z-10 mb-3">
          <img
            src="/logo-agenda.png"
            alt="Logo Kecamatan"
            className="h-16 w-auto object-contain drop-shadow-md"
          />
        </div>

        {/* Title */}
        <h3 className="relative z-10 text-xl font-bold leading-tight mb-2">
          Agenda {region?.name || 'Kecamatan Cibeureum'}
        </h3>

        {/* Description */}
        <p className="relative z-10 text-[12px] text-white/90 leading-relaxed">
          Dapatkan informasi terkait semua kegiatan yang dilakukan di{' '}
          {region?.name || 'Kecamatan Cibeureum'}.
        </p>
      </div>

      {/* ── Body ── */}
      <div className="p-4 flex flex-col flex-1 gap-3">

        {/* Month selector */}
        <button
          type="button"
          className="w-full flex items-center justify-between border border-gray-200 rounded-xl px-4 py-2.5 hover:bg-gray-50 transition-colors"
        >
          <span className="text-sm font-semibold text-[#222]">{currentMonth}</span>
          <ChevronDown className="w-4 h-4 text-[#2196F3]" />
        </button>

        {/* Week strip */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w - 1)}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-100 text-gray-500 transition-colors shrink-0"
            aria-label="Minggu sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 flex justify-between gap-0.5">
            {weekDays.map((day, i) => {
              const isSelected = i === selectedDayIdx;
              const isToday = i === todayIdx;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedDayIdx(i)}
                  className={`flex flex-col items-center gap-0.5 py-1.5 px-1.5 rounded-xl transition-all duration-200 flex-1 ${
                    isSelected
                      ? 'bg-[#2196F3] text-white shadow-md shadow-blue-200'
                      : isToday
                      ? 'bg-blue-50 text-[#2196F3]'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-[10px] font-semibold">{day.label}</span>
                  <span className="text-sm font-bold">{day.date}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setWeekOffset((w) => w + 1)}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-100 text-gray-500 transition-colors shrink-0"
            aria-label="Minggu berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Agenda cards */}
        <div className="flex flex-col gap-2 flex-1">
          {SAMPLE_AGENDA.map((item) => {
            const s = statusStyle(item.status);
            return (
              <div
                key={item.id}
                className="border border-gray-200 rounded-xl p-3 hover:shadow-sm hover:border-gray-300 transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${s.badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                    {item.statusLabel}
                  </span>
                  <button
                    type="button"
                    className="w-7 h-7 rounded-full bg-[#2196F3] flex items-center justify-center text-white hover:bg-blue-600 transition-colors shadow-sm"
                    aria-label="Detail agenda"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h4 className="text-[13px] font-bold text-[#1a1a1a] mb-1 line-clamp-1">
                  {item.title}
                </h4>
                <p className="text-[11px] text-gray-500">{item.time}</p>
                <p className="text-[11px] text-gray-400">{item.type}</p>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <Link
          to={`${getRoutePath('/news')}?tab=agenda`}
          className="w-full flex items-center justify-center gap-2 border border-[#2196F3] text-[#2196F3] rounded-xl py-2.5 text-sm font-semibold hover:bg-blue-50 transition-colors mt-auto"
        >
          Lihat Agenda Lainnya
        </Link>
      </div>
    </div>
  );
};

// ── Main BeritaAgenda component ───────────────────────────────────────────────
const BeritaAgenda = ({ region }) => {
  const accentBg = 'bg-[#2196F3]';
  const accentText = 'text-[#2196F3]';
  const accentBorder = 'border-[#2196F3]';

  const [newsItems, setNewsItems] = useState([]);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/public/news?per_page=4&sort_by=visitor&sort_order=desc');
        setNewsItems(res.data?.data?.items ?? []);
      } catch {
        setNewsItems([]);
      }
    };
    load();
  }, [region?.id]);

  const totalFeatured = Math.min(newsItems.length, 4);
  const featured = newsItems[featuredIndex] ?? newsItems[0];
  const listItems = newsItems.filter((_, i) => i !== featuredIndex).slice(0, 3);

  const nextFeatured = () => {
    if (newsItems.length === 0) return;
    setFeaturedIndex((i) => (i + 1) % totalFeatured);
  };

  const prevFeatured = () => {
    if (newsItems.length === 0) return;
    setFeaturedIndex((i) => (i - 1 + totalFeatured) % totalFeatured);
  };

  useEffect(() => {
    if (totalFeatured <= 1 || isHovered) return;
    const timer = setInterval(() => {
      setFeaturedIndex((i) => (i + 1) % totalFeatured);
    }, 3000);
    return () => clearInterval(timer);
  }, [isHovered, totalFeatured]);

  const featuredThumb =
    featured?.thumbnail ||
    'https://images.unsplash.com/photo-1577415124269-b9140d11a3b4?auto=format&fit=crop&q=80&w=1000';

  return (
    <section className="w-full py-12 px-4 md:px-8 bg-[#F5F5F5] flex justify-center font-sans">
      <div className="w-full max-w-[1100px]">
        <h2
          className="text-2xl md:text-3xl text-[#222] font-medium mb-6 drop-shadow-sm"
          style={{ fontFamily: "'Lora', serif" }}
        >
          Berita &amp; Agenda
        </h2>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* ── LEFT: Agenda sidebar ── */}
          <AgendaSidebar region={region} />

          {/* ── RIGHT: News panel ── */}
          <div className="flex-1 bg-white rounded-2xl border border-gray-200 shadow-sm p-4 lg:p-5 flex flex-col">
            {featured ? (
              <div
                className="relative mb-5"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                <Link
                  to={getRoutePath(`/news/${featured.id}`)}
                  className="w-full h-[240px] md:h-[300px] rounded-xl overflow-hidden relative group block"
                >
                  <img
                    src={featuredThumb}
                    alt={featured.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  <div className="absolute inset-0 p-5 flex flex-col justify-end">
                    <h3 className="text-xl md:text-2xl font-bold text-white mb-2 leading-tight line-clamp-2 font-serif">
                      {featured.title}
                    </h3>
                    <p className="text-xs text-gray-300 font-medium mb-3">
                      {formatNewsDateShort(featured.created_at)}
                    </p>
                    <p className="text-xs text-gray-300 line-clamp-2 mb-4 max-w-[85%]">
                      {newsExcerpt(featured.content, 140)}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className={`${accentBg} text-white px-5 py-2.5 rounded-lg text-sm font-semibold`}>
                        Baca Selengkapnya
                      </span>
                      {totalFeatured > 1 && (
                        <div className="flex items-center gap-1" onClick={(e) => e.preventDefault()}>
                          {Array.from({ length: totalFeatured }).map((_, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setFeaturedIndex(i)}
                              className={`rounded-full transition-all duration-300 ${
                                i === featuredIndex
                                  ? 'w-5 h-2 bg-white'
                                  : 'w-2 h-2 bg-white/50 hover:bg-white/80'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
                {totalFeatured > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevFeatured}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 flex items-center justify-center text-white transition-all backdrop-blur-sm"
                      aria-label="Berita sebelumnya"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={nextFeatured}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 flex items-center justify-center text-white transition-all backdrop-blur-sm"
                      aria-label="Berita berikutnya"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="h-[240px] rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 text-sm mb-5">
                Belum ada berita
              </div>
            )}

            <div className="flex border-b border-gray-200 mb-6">
              <span className={`flex-1 pb-3 text-center text-sm font-bold ${accentText} border-b-2 ${accentBorder}`}>
                Paling Banyak Dibaca
              </span>
            </div>

            <div className="flex flex-col gap-4 flex-1">
              {listItems.length > 0 ? (
                listItems.map((item) => (
                  <Link
                    key={item.id}
                    to={getRoutePath(`/news/${item.id}`)}
                    className="flex gap-4 p-4 border border-gray-200 rounded-xl hover:shadow-sm hover:border-gray-300 transition-all duration-200"
                  >
                    <div className="w-[100px] h-[100px] md:w-[120px] md:h-[100px] bg-gray-200 rounded-lg shrink-0 overflow-hidden">
                      <img
                        src={
                          item.thumbnail ||
                          'https://images.unsplash.com/photo-1577415124269-b9140d11a3b4?auto=format&fit=crop&w=200'
                        }
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-center min-w-0">
                      <h4 className="text-base font-bold text-[#222] mb-1 line-clamp-1 font-serif">
                        {item.title}
                      </h4>
                      <p className="text-xs text-gray-500 font-medium mb-2">
                        {formatNewsDateShort(item.created_at)}
                      </p>
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                        {newsExcerpt(item.content, 100)}
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-gray-500 py-6 text-center">Memuat berita...</p>
              )}
            </div>

            <Link
              to={`${getRoutePath('/news')}?tab=berita`}
              className={`mt-6 w-full flex items-center justify-center gap-2 border ${accentBorder} ${accentText} rounded-lg py-3 text-sm font-semibold hover:bg-blue-50 transition-colors`}
            >
              Lihat Berita Lainnya
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BeritaAgenda;

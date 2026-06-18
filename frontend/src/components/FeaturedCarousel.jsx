import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import { getRoutePath } from '../lib/tenant';
import { Link } from 'react-router-dom';

const AUTOPLAY_MS = 3000;

const FALLBACK_SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1559163853-4f32ea4418e5?auto=format&fit=crop&w=1200&q=80',
    title: 'Memuat Berita...',
    subtitle: 'Tunggu sebentar, berita sedang dipersiapkan untuk Anda.',
    id: null,
  },
];

// index wrap untuk infinite loop
const wrap = (total, index) => ((index % total) + total) % total;

const FeaturedCarousel = () => {
  const [slides, setSlides] = useState(FALLBACK_SLIDES);
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef(null);

  // Fetch 4 berita terpopuler (diurutkan berdasarkan visitor/jumlah dibaca)
  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/public/news?per_page=4&sort_by=visitor&sort_order=desc');
        const items = res.data?.data?.items ?? [];
        if (items.length > 0) {
          setSlides(
            items.map((item) => ({
              id: item.id,
              title: item.title,
              subtitle: item.content
                ? item.content.replace(/<[^>]*>/g, '').slice(0, 120) +
                  (item.content.length > 120 ? '…' : '')
                : '',
              image:
                item.thumbnail ||
                'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=80',
            }))
          );
        }
      } catch {
        // gunakan fallback slides jika gagal
      }
    };
    load();
  }, []);

  const TOTAL = slides.length;

  const goNext = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => wrap(TOTAL, prev + 1));
  }, [TOTAL]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => wrap(TOTAL, prev - 1));
  }, [TOTAL]);

  const goTo = useCallback(
    (index) => {
      setDirection(index > current ? 1 : -1);
      setCurrent(index);
    },
    [current]
  );

  // Reset current jika slides berubah dan index out of range
  useEffect(() => {
    if (current >= TOTAL) setCurrent(0);
  }, [TOTAL, current]);

  // Autoplay
  useEffect(() => {
    clearInterval(timerRef.current);
    if (!isHovered && TOTAL > 1) {
      timerRef.current = setInterval(() => {
        setDirection(1);
        setCurrent((prev) => wrap(TOTAL, prev + 1));
      }, AUTOPLAY_MS);
    }
    return () => clearInterval(timerRef.current);
  }, [isHovered, TOTAL]);

  const prevIdx = wrap(TOTAL, current - 1);
  const nextIdx = wrap(TOTAL, current + 1);

  const variants = {
    enter: (dir) => ({ x: dir > 0 ? '60%' : '-60%', opacity: 0, scale: 0.8 }),
    center: { x: 0, opacity: 1, scale: 1, zIndex: 2 },
    exit: (dir) => ({ x: dir > 0 ? '-60%' : '60%', opacity: 0, scale: 0.8, zIndex: 0 }),
  };

  const activeSlide = slides[current] ?? slides[0];
  const prevSlide = slides[prevIdx] ?? slides[0];
  const nextSlide = slides[nextIdx] ?? slides[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
      className="w-full max-w-[1400px] mx-auto px-0 md:px-4 flex flex-col items-center select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Area carousel */}
      <div className="w-full flex items-center justify-center gap-3 md:gap-4 pt-4 pb-2 relative">

        {/* Slide KIRI (preview samar) */}
        {TOTAL > 1 && (
          <div
            className="hidden sm:block relative shrink-0 w-[22%] md:w-[25%] aspect-[16/9] rounded-2xl overflow-hidden opacity-40 blur-[1.5px] scale-90 cursor-pointer transition-all duration-300 hover:opacity-60"
            onClick={goPrev}
          >
            <img src={prevSlide.image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40" />
          </div>
        )}

        {/* Slide AKTIF (tengah, besar) */}
        <div className="relative flex-1 min-w-0 aspect-[16/8] sm:aspect-[21/9] rounded-[24px] md:rounded-[32px] overflow-hidden shadow-2xl border border-white/10 ring-2 ring-white/20">
          <AnimatePresence custom={direction} mode="wait" initial={false}>
            <motion.div
              key={current}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: [0.32, 0, 0.67, 0] }}
              className="absolute inset-0"
            >
              <img
                src={activeSlide.image}
                alt={activeSlide.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 w-full p-6 md:p-10 flex flex-col items-center text-center">
                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                  className="text-white text-2xl md:text-3xl font-bold mb-2 md:mb-3 drop-shadow-lg line-clamp-2"
                >
                  {activeSlide.title}
                </motion.h2>
                {activeSlide.subtitle && (
                  <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.3 }}
                    className="text-white/90 text-[12px] md:text-base max-w-2xl drop-shadow-md font-light line-clamp-2"
                  >
                    {activeSlide.subtitle}
                  </motion.p>
                )}
                {activeSlide.id && (
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.4 }}
                    className="mt-4"
                  >
                    <Link
                      to={getRoutePath(`/news/${activeSlide.id}`)}
                      className="inline-block bg-[#2196F3] hover:bg-blue-600 text-white text-xs md:text-sm font-semibold px-5 py-2 rounded-full shadow-md transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Baca Selengkapnya →
                    </Link>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slide KANAN (preview samar) */}
        {TOTAL > 1 && (
          <div
            className="hidden sm:block relative shrink-0 w-[22%] md:w-[25%] aspect-[16/9] rounded-2xl overflow-hidden opacity-40 blur-[1.5px] scale-90 cursor-pointer transition-all duration-300 hover:opacity-60"
            onClick={goNext}
          >
            <img src={nextSlide.image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40" />
          </div>
        )}
      </div>

      {/* Kontrol: tombol + progress bar + nomor */}
      <div className="flex flex-row items-center justify-center mt-3 gap-4 md:gap-6 z-30">
        {TOTAL > 1 && (
          <div className="flex gap-2">
            <button
              onClick={goPrev}
              className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#2196F3] flex items-center justify-center text-white hover:bg-blue-600 active:scale-95 transition-all shadow-md cursor-pointer"
              aria-label="Slide sebelumnya"
            >
              <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" strokeWidth={2.5} />
            </button>
            <button
              onClick={goNext}
              className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#2196F3] flex items-center justify-center text-white hover:bg-blue-600 active:scale-95 transition-all shadow-md cursor-pointer"
              aria-label="Slide berikutnya"
            >
              <ChevronRight className="w-5 h-5 md:w-6 md:h-6" strokeWidth={2.5} />
            </button>
          </div>
        )}

        <div className="w-[130px] md:w-[240px] lg:w-[340px] h-1.5 bg-gray-400/50 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#2196F3] rounded-full transition-all duration-300 ease-out"
            style={{ width: `${((current + 1) / TOTAL) * 100}%` }}
          />
        </div>

        <span className="text-white font-semibold text-lg md:text-xl min-w-[28px] text-center drop-shadow-md">
          {current + 1}
        </span>
      </div>

      {/* Dot indicator */}
      {TOTAL > 1 && (
        <div className="flex gap-2 mt-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`rounded-full transition-all duration-300 ${
                i === current
                  ? 'w-5 h-2 bg-[#2196F3]'
                  : 'w-2 h-2 bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default FeaturedCarousel;

import { useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

/**
 * Kartu tab overlap banner — sama pola UI halaman /profil.
 * `scrollable`: true = lebar tetap + scroll horizontal (untuk banyak tab, mis. sarana prasarana).
 */
export default function OverlappingTabCards({
  tabs,
  activeId,
  onSelect,
  scrollRef,
  onScroll,
  borderBottomPrimaryClass,
  textPrimaryClass,
  hoverTextPrimaryClass,
  scrollable = false,
}) {
  const { themeDark } = useTheme();

  useEffect(() => {
    if (!scrollRef?.current) return;
    const activeEl = scrollRef.current.querySelector('[data-tab-active="true"]');
    activeEl?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activeId, scrollRef]);

  const cardWidthClass = scrollable
    ? 'min-w-[240px] max-w-[260px] w-[240px]'
    : 'w-[240px] lg:flex-1';

  const chevronClass = scrollable
    ? `absolute z-30 w-10 h-10 rounded-full shadow-md border flex items-center justify-center transition-all hidden md:flex ${
        themeDark
          ? 'bg-[#182232] border-[rgba(72,96,130,0.35)] text-[#a8b8d0] hover:text-[#5eb8ff] hover:scale-105'
          : `bg-white border-gray-100 text-gray-500 ${hoverTextPrimaryClass} hover:scale-105`
      }`
    : `absolute z-30 w-10 h-10 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center text-gray-500 ${hoverTextPrimaryClass} hover:scale-105 transition-all hidden md:flex opacity-0 group-hover:opacity-100`;

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 -mt-16 relative z-20 w-full mb-10 flex items-center group">
      <button
        type="button"
        onClick={() => onScroll('left')}
        aria-label="Geser kategori ke kiri"
        className={`${chevronClass} left-0 md:left-2 lg:-left-5`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div
        ref={scrollRef}
        className={`flex gap-4 overflow-x-auto w-full pb-4 lg:pb-0 snap-x snap-mandatory scrollbar-hide px-2 pt-2 ${
          scrollable ? 'scroll-smooth' : ''
        }`}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {tabs.map((tab) => {
          const isActive = activeId === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              data-tab-active={isActive ? 'true' : 'false'}
              onClick={() => onSelect(tab.id)}
              className={`group relative flex items-start gap-3 text-left p-4 md:p-5 rounded-xl transition-all duration-300 shrink-0 snap-center ${cardWidthClass} ${
                isActive
                  ? themeDark
                    ? `bg-[#182232] shadow-lg border border-[rgba(94,130,175,0.45)] border-b-[3px] ${borderBottomPrimaryClass} z-10 scale-[1.02]`
                    : `bg-white shadow-lg border border-gray-200 border-b-[3px] ${borderBottomPrimaryClass} z-10 scale-[1.02]`
                  : themeDark
                    ? 'bg-[#141b28] border border-[rgba(72,96,130,0.35)] hover:bg-[#1f2b42] hover:border-[#2196F3] hover:-translate-y-0.5'
                    : 'bg-[#F9FAFB]/80 border border-gray-200 hover:border-[#2196F3] hover:bg-white hover:shadow-sm hover:-translate-y-0.5'
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {tab.renderIcon ? (
                  tab.renderIcon({ isActive, textPrimaryClass, themeDark })
                ) : (
                  <Icon
                    className={`w-6 h-6 ${themeDark ? 'text-[#5eb8ff]' : textPrimaryClass}`}
                    strokeWidth={1.5}
                  />
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <h3
                  className={`font-bold text-[14px] mb-1 leading-snug transition-colors duration-300 ${
                    themeDark ? 'text-[#e2e8f0]' : isActive ? 'text-[#1F2937]' : 'text-[#374151]'
                  }`}
                >
                  {tab.label}
                </h3>
                <p
                  className={`text-[11.5px] leading-relaxed ${
                    themeDark ? 'text-[#7b8ca8]' : 'text-[#6B7280]'
                  }`}
                >
                  {tab.desc ?? tab.sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => onScroll('right')}
        aria-label="Geser kategori ke kanan"
        className={`${chevronClass} right-0 md:right-2 lg:-right-5`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { api } from '../../lib/api';
import {
  DonutChart,
  HighlightCards,
  SectionCard,
  SelectDropdown,
  StatisticsTable,
} from './statistikShared';

// ─── Animations ─────────────────────────────────────────────────────────────
const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const staggerItem = {
  initial: { opacity: 0, x: -12 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

// ─── Constants ───────────────────────────────────────────────────────────────
const YEARS = ['2025', '2024', '2023', '2022'];

const CATEGORIES = [
  { id: 'pekerjaan', label: 'Pekerjaan' },
  { id: 'status-kawin', label: 'Status Kawin' },
  { id: 'agama', label: 'Agama' },
  { id: 'kepala-keluarga', label: 'Kepala Keluarga' },
  { id: 'pendidikan', label: 'Pendidikan' },
  { id: 'golongan-darah', label: 'Golongan Darah' },
  { id: 'kelas-sosial', label: 'Kelas Sosial' },
  { id: 'piramida-penduduk', label: 'Piramida Penduduk' },
];

const CHART_COLORS = [
  '#9C27B0', '#E91E63', '#2196F3', '#4CAF50',
  '#FF9800', '#00BCD4', '#795548', '#607D8B',
];

const CATEGORY_CONFIG = {
  'kelas-sosial': {
    unit: 'Keluarga', amountLabel: 'Jumlah Keluarga',
    highlightMost: 'Statistik Terbanyak', highlightTotal: 'Total Keluarga',
  },
  'kepala-keluarga': {
    unit: 'KK', amountLabel: 'Jumlah KK',
    highlightMost: 'Statistik Terbanyak', highlightTotal: 'Total KK',
  },
  default: {
    unit: 'Penduduk', amountLabel: 'Jumlah Penduduk',
    highlightMost: 'Statistik Terbanyak', highlightTotal: 'Jumlah Penduduk',
  },
};

// ─── Helpers ────────────────────────────────────────────────────────────────
function buildRows(rawRows, baseTotal) {
  const hasGenderCounts = rawRows.some(r => r.male !== undefined && r.female !== undefined);
  let activeBaseTotal = baseTotal;
  if (hasGenderCounts) {
    const calculatedBase = rawRows.reduce((sum, r) => sum + (r.male ?? 0) + (r.female ?? 0), 0);
    if (calculatedBase > 0) {
      activeBaseTotal = calculatedBase;
    }
  }

  return rawRows.map((row, idx) => {
    if (row.male !== undefined && row.female !== undefined) {
      const total = row.male + row.female;
      return {
        label: row.label, male: row.male, female: row.female, total,
        percent: row.percent ?? (activeBaseTotal > 0 ? Math.round((total / activeBaseTotal) * 1000) / 10 : 0),
        color: CHART_COLORS[idx % CHART_COLORS.length],
      };
    }
    const total = Math.round((baseTotal * (row.percent ?? 0)) / 100);
    const male = Math.round(total * (row.maleRatio ?? 0.5));
    const female = total - male;
    return { label: row.label, male, female, total, percent: row.percent ?? 0, color: CHART_COLORS[idx % CHART_COLORS.length] };
  });
}

// ─── Sub-components ─────────────────────────────────────────────────────────
function PopulationPyramid({ data }) {
  const maxVal = Math.max(...data.flatMap((d) => [d.male, d.female]));
  return (
    <motion.div className="space-y-1" variants={staggerContainer} initial="initial" animate="animate">
      <motion.div variants={fadeUp} className="flex justify-between items-center mb-6 px-2">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#2196F3]" />
          <span className="text-[12px] font-semibold text-gray-600 dark:text-gray-400">Laki-laki</span>
        </div>
        <span className="text-[12px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Kelompok Umur</span>
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-semibold text-gray-600 dark:text-gray-400">Perempuan</span>
          <span className="w-3 h-3 rounded-sm bg-[#E91E63]" />
        </div>
      </motion.div>
      {data.map((row, idx) => {
        const maleWidth = (row.male / maxVal) * 100;
        const femaleWidth = (row.female / maxVal) * 100;
        return (
          <motion.div key={row.label} variants={staggerItem} className="flex items-center gap-2 h-7">
            <div className="flex-1 flex justify-end items-center gap-2">
              <span className="text-[10px] text-gray-400 dark:text-gray-500 w-10 text-right tabular-nums hidden sm:block">{row.male.toLocaleString('id-ID')}</span>
              <div className="flex-1 flex justify-end h-5 max-w-[45%]">
                <motion.div className="h-full bg-[#2196F3] rounded-l-sm origin-right"
                  initial={{ width: 0 }} animate={{ width: `${maleWidth}%` }}
                  transition={{ duration: 0.7, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
            <span className="text-[11px] font-bold text-gray-600 dark:text-gray-300 w-12 text-center shrink-0">{row.label}</span>
            <div className="flex-1 flex justify-start items-center gap-2">
              <div className="flex-1 flex justify-start h-5 max-w-[45%]">
                <motion.div className="h-full bg-[#E91E63] rounded-r-sm origin-left"
                  initial={{ width: 0 }} animate={{ width: `${femaleWidth}%` }}
                  transition={{ duration: 0.7, delay: idx * 0.05 + 0.03, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 w-10 tabular-nums hidden sm:block">{row.female.toLocaleString('id-ID')}</span>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

function EmptyState({ category }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-20 bg-white dark:bg-[#1a1a1e] rounded-2xl border border-dashed border-gray-200 dark:border-gray-800"
    >
      <div className="w-16 h-16 rounded-2xl bg-[#2196F3]/5 flex items-center justify-center mb-4">
        <BarChart3 className="w-8 h-8 text-[#2196F3]/40" />
      </div>
      <h3 className="text-base font-bold text-gray-700 dark:text-gray-300 mb-1">Data Belum Tersedia</h3>
      <p className="text-sm text-gray-400 dark:text-gray-500 text-center max-w-xs">
        Admin belum memasukkan data untuk kategori <span className="font-semibold text-gray-600 dark:text-gray-300">"{category}"</span>. Data akan tampil di sini setelah admin mengisi melalui panel editor statistik.
      </p>
    </motion.div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function StatistikKependudukan({ region }) {
  const [year, setYear] = useState('2024');
  const [category, setCategory] = useState('pekerjaan');
  const [rawData, setRawData] = useState(null);
  const [loadingData, setLoadingData] = useState(false);

  const regionLabel = region?.name || 'Kecamatan Cibeureum';
  const categoryMeta = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];
  const config = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.default;
  const isPyramid = category === 'piramida-penduduk';
  const showGenderCards = category !== 'kepala-keluarga';
  const contentKey = `${year}-${category}`;

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      setLoadingData(true);
      setRawData(null);
      try {
        const res = await api.get('/public/statistik', { params: { year, category } });
        if (!cancelled) {
          setRawData(res.data?.data ?? null);
        }
      } catch (err) {
        console.warn('Gagal memuat data statistik kependudukan:', err.message);
        if (!cancelled) setRawData(null);
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, [year, category]);

  const BASE_TOTAL = CATEGORY_CONFIG[category] ? 14210 : 48562;

  const rows = useMemo(() => {
    if (!rawData || isPyramid) return [];
    return buildRows(rawData, BASE_TOTAL);
  }, [rawData, isPyramid, BASE_TOTAL]);

  const totals = useMemo(() =>
    rows.reduce((acc, r) => ({ male: acc.male + r.male, female: acc.female + r.female, grand: acc.grand + r.total }), { male: 0, female: 0, grand: 0 }),
    [rows]);

  const pyramidData = (isPyramid && rawData) ? rawData : [];
  const hasData = isPyramid ? pyramidData.length > 0 : rows.length > 0;

  return (
    <div className="statistik-page-inner p-6 md:p-10 space-y-6 md:space-y-8 bg-gray-50/50 dark:bg-transparent">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6"
      >
        <div className="space-y-1">
          <h2 className="text-2xl md:text-[26px] font-bold text-gray-900 dark:text-gray-100 font-serif tracking-tight">Data Statistik</h2>
          <p className="text-[13px] md:text-sm text-gray-500 dark:text-gray-400">
            Kependudukan berdasarkan kategori{' '}
            <motion.span key={categoryMeta.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              className="font-bold text-gray-700 dark:text-gray-250 inline-block">{categoryMeta.label}</motion.span>
            <span className="text-gray-400 dark:text-gray-500"> · {regionLabel}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <SelectDropdown value={year} onChange={setYear} className="w-[100px]"
            options={YEARS.map((y) => ({ value: y, label: y }))} />
          <SelectDropdown value={category} onChange={setCategory} className="w-[200px] sm:w-[220px]"
            options={CATEGORIES.map((c) => ({ value: c.id, label: c.label }))} />
        </div>
      </motion.div>

      {/* Loading */}
      {loadingData && (
        <div className="flex justify-center items-center py-20">
          <div className="w-8 h-8 border-4 border-[#2196F3] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Content */}
      {!loadingData && (
        <AnimatePresence mode="wait">
          {!hasData ? (
            <motion.div key={`empty-${contentKey}`} {...fadeUp}>
              <EmptyState category={categoryMeta.label} />
            </motion.div>
          ) : isPyramid ? (
            <motion.div key={`pyramid-${contentKey}`} {...fadeUp} transition={{ duration: 0.45 }}>
              <SectionCard title={`Piramida Penduduk ${year}`}>
                <PopulationPyramid data={pyramidData} />
              </SectionCard>
            </motion.div>
          ) : (
            <motion.div key={contentKey} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }} className="space-y-6 md:space-y-8"
            >
              <SectionCard title="Persentase Terhitung" delay={0.05}>
                <DonutChart rows={rows} total={totals.grand} unit={config.unit} />
              </SectionCard>
              <SectionCard title="Disoroti" delay={0.12}>
                <HighlightCards rows={rows} totals={totals} config={config} showGenderCards={showGenderCards} />
              </SectionCard>
              <SectionCard title="Tabel Statistik" delay={0.18}>
                <StatisticsTable rows={rows} config={config} />
              </SectionCard>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}


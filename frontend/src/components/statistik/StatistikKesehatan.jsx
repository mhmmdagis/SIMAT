import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { api } from '../../lib/api';
import {
  STATISTIK_YEARS,
  buildRowsFromPercent,
  DonutChart,
  HighlightCards,
  SectionCard,
  SelectDropdown,
  StatisticsTable,
} from './statistikShared';

const PROGRAMS = [
  { id: 'jamkesmas', label: 'Jamkesmas' },
  { id: 'gizi-buruk', label: 'Gizi Buruk' },
  { id: 'kehamilan', label: 'Kehamilan' },
];

const PROGRAM_CONFIG = {
  jamkesmas: {
    unit: 'Peserta', amountLabel: 'Jumlah Peserta',
    highlightMost: 'Statistik Terbanyak', highlightTotal: 'Total Peserta Jamkesmas',
    showGenderCards: true, baseTotal: 42180, centerSublabel: 'Status',
    searchPlaceholder: 'Cari status kepesertaan',
  },
  'gizi-buruk': {
    unit: 'Balita', amountLabel: 'Jumlah Balita',
    highlightMost: 'Statistik Terbanyak', highlightTotal: 'Total Balita Terpantau',
    showGenderCards: true, baseTotal: 3240, centerSublabel: 'Status Gizi',
    searchPlaceholder: 'Cari kategori status gizi',
  },
  kehamilan: {
    unit: 'Ibu Hamil', amountLabel: 'Jumlah Ibu',
    highlightMost: 'Statistik Terbanyak', highlightTotal: 'Total Ibu Hamil Terpantau',
    showGenderCards: false, baseTotal: 1850, centerSublabel: 'Fase',
    searchPlaceholder: 'Cari fase / status kehamilan',
  },
};

function EmptyState({ program }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200"
    >
      <div className="w-16 h-16 rounded-2xl bg-[#2196F3]/5 flex items-center justify-center mb-4">
        <BarChart3 className="w-8 h-8 text-[#2196F3]/40" />
      </div>
      <h3 className="text-base font-bold text-gray-700 mb-1">Data Belum Tersedia</h3>
      <p className="text-sm text-gray-400 text-center max-w-xs">
        Admin belum memasukkan data untuk kategori{' '}
        <span className="font-semibold text-gray-600">"{program}"</span>.
        Data akan tampil di sini setelah admin mengisi melalui panel editor statistik.
      </p>
    </motion.div>
  );
}

export default function StatistikKesehatan({ region }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [year, setYear] = useState('2024');
  const [rawData, setRawData] = useState(null);
  const [loadingData, setLoadingData] = useState(false);

  const programParam = searchParams.get('program');
  const program = ['jamkesmas', 'gizi-buruk', 'kehamilan'].includes(programParam)
    ? programParam
    : 'jamkesmas';
  const programMeta = PROGRAMS.find((p) => p.id === program) ?? PROGRAMS[0];
  const config = PROGRAM_CONFIG[program] ?? PROGRAM_CONFIG.jamkesmas;
  const regionLabel = region?.name || 'Kecamatan Cibeureum';
  const contentKey = `${year}-${program}`;

  const setProgram = (id) => setSearchParams({ tab: 'kesehatan', program: id });

  // Fetch real data from server
  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      setLoadingData(true);
      setRawData(null);
      try {
        const res = await api.get('/public/statistik', { params: { year, category: program } });
        if (!cancelled) setRawData(res.data?.data ?? null);
      } catch (err) {
        console.warn('Gagal memuat data statistik kesehatan:', err.message);
        if (!cancelled) setRawData(null);
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, [year, program]);

  const rows = useMemo(() => {
    if (!rawData) return [];
    return buildRowsFromPercent(rawData, config.baseTotal);
  }, [rawData, config.baseTotal]);

  const totals = useMemo(() =>
    rows.reduce(
      (acc, r) => ({ male: acc.male + r.male, female: acc.female + r.female, grand: acc.grand + r.total }),
      { male: 0, female: 0, grand: 0 }
    ),
    [rows]
  );

  const tableConfig = {
    unit: config.unit,
    amountLabel: config.amountLabel,
    highlightMost: config.highlightMost,
    highlightTotal: config.highlightTotal,
  };

  return (
    <div className="statistik-page-inner p-6 md:p-10 space-y-6 md:space-y-8 bg-gray-50/50">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6"
      >
        <div className="space-y-1">
          <h2 className="text-2xl md:text-[26px] font-bold text-gray-900 font-serif tracking-tight">
            Data Statistik
          </h2>
          <p className="text-[13px] md:text-sm text-gray-500">
            Kesehatan berdasarkan kategori{' '}
            <motion.span
              key={programMeta.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-bold text-gray-700 inline-block"
            >
              {programMeta.label}
            </motion.span>
            <span className="text-gray-400"> · {regionLabel}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <SelectDropdown
            value={year}
            onChange={setYear}
            className="w-[100px]"
            options={STATISTIK_YEARS.map((y) => ({ value: y, label: y }))}
          />
          <SelectDropdown
            value={program}
            onChange={setProgram}
            className="w-[200px] sm:w-[220px]"
            options={PROGRAMS.map((p) => ({ value: p.id, label: p.label }))}
          />
        </div>
      </motion.div>

      {/* Loading spinner */}
      {loadingData && (
        <div className="flex justify-center items-center py-20">
          <div className="w-8 h-8 border-4 border-[#2196F3] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loadingData && (
        <AnimatePresence mode="wait">
          {rows.length === 0 ? (
            <motion.div
              key={`empty-${contentKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <EmptyState program={programMeta.label} />
            </motion.div>
          ) : (
            <motion.div
              key={contentKey}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 md:space-y-8"
            >
              <SectionCard title="Persentase Terhitung" delay={0.05}>
                <DonutChart
                  rows={rows}
                  total={totals.grand}
                  unit={config.unit}
                  centerSublabel={config.centerSublabel}
                />
              </SectionCard>

              <SectionCard title="Disoroti" delay={0.12}>
                <HighlightCards
                  rows={rows}
                  totals={totals}
                  config={tableConfig}
                  showGenderCards={config.showGenderCards}
                />
              </SectionCard>

              <SectionCard title="Tabel Statistik" delay={0.18}>
                <StatisticsTable
                  rows={rows}
                  config={tableConfig}
                  searchPlaceholder={config.searchPlaceholder}
                />
              </SectionCard>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

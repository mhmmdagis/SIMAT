/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

export const STATISTIK_YEARS = ['2025', '2024', '2023', '2022'];

export const SEKTOR_CATEGORIES = {
  kependudukan: {
    label: 'Kependudukan',
    categories: [
      { id: 'pekerjaan', label: 'Pekerjaan' },
      { id: 'status-kawin', label: 'Status Kawin' },
      { id: 'agama', label: 'Agama' },
      { id: 'kepala-keluarga', label: 'Kepala Keluarga' },
      { id: 'pendidikan', label: 'Pendidikan' },
      { id: 'golongan-darah', label: 'Golongan Darah' },
      { id: 'kelas-sosial', label: 'Kelas Sosial' },
      { id: 'piramida-penduduk', label: 'Piramida Penduduk' },
    ]
  },
  'bantuan-sosial': {
    label: 'Bantuan Sosial',
    categories: [
      { id: 'raskin', label: 'Raskin' },
      { id: 'buruh-migran', label: 'Buruh Migran' },
    ]
  },
  kesehatan: {
    label: 'Kesehatan',
    categories: [
      { id: 'jamkesmas', label: 'Jamkesmas' },
      { id: 'gizi-buruk', label: 'Gizi Buruk' },
      { id: 'kehamilan', label: 'Kehamilan' },
    ]
  }
};

export const DEFAULT_STATISTIK_DATA = {
  'status-kawin': [
    { label: 'Belum Kawin', percent: 29.4, maleRatio: 0.59 },
    { label: 'Kawin', percent: 62.0, maleRatio: 0.52 },
    { label: 'Cerai Hidup', percent: 5.8, maleRatio: 0.32 },
    { label: 'Cerai Mati', percent: 2.7, maleRatio: 0.17 },
    { label: 'Tidak Diketahui', percent: 0.1, maleRatio: 0 },
  ],
  pekerjaan: [
    { label: 'Karyawan Swasta', percent: 28.1, maleRatio: 0.58 },
    { label: 'Pedagang / Wiraswasta', percent: 23.1, maleRatio: 0.55 },
    { label: 'Petani / Nelayan', percent: 17.3, maleRatio: 0.62 },
    { label: 'Buruh / Pekerja Harian', percent: 12.7, maleRatio: 0.65 },
    { label: 'PNS / TNI / Polri', percent: 8.8, maleRatio: 0.72 },
    { label: 'Pelajar / Mahasiswa', percent: 8.0, maleRatio: 0.48 },
    { label: 'Belum Bekerja / Lainnya', percent: 3.9, maleRatio: 0.45 },
  ],
  agama: [
    { label: 'Islam', percent: 94.9, maleRatio: 0.51 },
    { label: 'Kristen', percent: 2.9, maleRatio: 0.49 },
    { label: 'Katolik', percent: 1.2, maleRatio: 0.48 },
    { label: 'Hindu', percent: 0.6, maleRatio: 0.5 },
    { label: 'Buddha', percent: 0.2, maleRatio: 0.5 },
    { label: 'Konghucu / Lainnya', percent: 0.1, maleRatio: 0.5 },
  ],
  'kepala-keluarga': [
    { label: 'Laki-laki', percent: 90.4, male: 12840, female: 0 },
    { label: 'Perempuan', percent: 9.6, male: 0, female: 1370 },
  ],
  pendidikan: [
    { label: 'SMA / Sederajat', percent: 34.7, maleRatio: 0.52 },
    { label: 'SD / Sederajat', percent: 24.3, maleRatio: 0.51 },
    { label: 'SMP / Sederajat', percent: 21.1, maleRatio: 0.5 },
    { label: 'Diploma / S1', percent: 12.6, maleRatio: 0.54 },
    { label: 'Tidak / Belum Sekolah', percent: 4.4, maleRatio: 0.48 },
    { label: 'S2 / S3', percent: 2.9, maleRatio: 0.56 },
  ],
  'golongan-darah': [
    { label: 'O', percent: 39.6, maleRatio: 0.52 },
    { label: 'A', percent: 29.4, maleRatio: 0.51 },
    { label: 'B', percent: 24.4, maleRatio: 0.5 },
    { label: 'AB', percent: 5.8, maleRatio: 0.53 },
    { label: 'Tidak Diketahui', percent: 0.7, maleRatio: 0.5 },
  ],
  'kelas-sosial': [
    { label: 'Menengah', percent: 45.6, maleRatio: 0.52 },
    { label: 'Rendah', percent: 29.4, maleRatio: 0.51 },
    { label: 'Prasejahtera', percent: 14.1, maleRatio: 0.5 },
    { label: 'Menengah Atas', percent: 9.6, maleRatio: 0.54 },
    { label: 'Tinggi', percent: 1.3, maleRatio: 0.55 },
  ],
  'piramida-penduduk': [
    { label: '0-4', male: 2140, female: 1980 },
    { label: '5-9', male: 2280, female: 2120 },
    { label: '10-14', male: 2420, female: 2310 },
    { "label": "15-19", "male": 2680, "female": 2540 },
    { "label": "20-24", "male": 3120, "female": 2980 },
    { "label": "25-29", "male": 3280, "female": 3140 },
    { "label": "30-34", "male": 3020, "female": 2890 },
    { "label": "35-39", "male": 2780, "female": 2720 },
    { "label": "40-44", "male": 2540, "female": 2480 },
    { "label": "45-49", "male": 2280, "female": 2240 },
    { "label": "50-54", "male": 1980, "female": 2020 },
    { "label": "55-59", "male": 1680, "female": 1740 },
    { "label": "60-64", "male": 1320, "female": 1420 },
    { "label": "65-69", "male": 980, "female": 1080 },
    { "label": "70-74", "male": 620, "female": 740 },
    { "label": "75+", "male": 380, "female": 520 },
  ],
  raskin: [
    { label: 'Penerima Aktif', percent: 62.4, maleRatio: 0.48 },
    { label: 'Proses Verifikasi RT/RW', percent: 14.2, maleRatio: 0.46 },
    { label: 'Antrean Bulan Berikutnya', percent: 11.8, maleRatio: 0.47 },
    { label: 'Non-Aktif / Keluar Program', percent: 8.1, maleRatio: 0.45 },
    { label: 'Tidak Memenuhi Kriteria', percent: 3.5, maleRatio: 0.44 },
  ],
  'buruh-migran': [
    { label: 'Bekerja (PMI Aktif)', percent: 58.2, maleRatio: 0.72 },
    { label: 'Pulang / Cuti Kampung', percent: 21.5, maleRatio: 0.68 },
    { label: 'Penerima Bantuan Pelatihan', percent: 12.4, maleRatio: 0.55 },
    { label: 'Pendaftar Baru', percent: 5.9, maleRatio: 0.6 },
    { label: 'Non-Aktif / Selesai Kontrak', percent: 2.0, maleRatio: 0.65 },
  ],
  jamkesmas: [
    { label: 'Peserta Aktif', percent: 68.5, maleRatio: 0.49 },
    { label: 'Proses Pendaftaran Baru', percent: 12.4, maleRatio: 0.48 },
    { label: 'Belum Memiliki Jamkesmas', percent: 11.2, maleRatio: 0.47 },
    { label: 'Peserta Non-Aktif / Pindah', percent: 5.4, maleRatio: 0.5 },
    { label: 'Tunggakan / Perlu Verifikasi', percent: 2.5, maleRatio: 0.46 },
  ],
  'gizi-buruk': [
    { label: 'Gizi Baik', percent: 72.4, maleRatio: 0.51 },
    { label: 'Gizi Kurang', percent: 16.8, maleRatio: 0.52 },
    { label: 'Gizi Buruk', percent: 6.2, maleRatio: 0.5 },
    { label: 'Stunting (Pendek)', percent: 3.8, maleRatio: 0.53 },
    { label: 'Dalam Intervensi PMT', percent: 0.8, maleRatio: 0.49 },
  ],
  kehamilan: [
    { label: 'Trimester I', percent: 28.6, maleRatio: 0 },
    { label: 'Trimester II', percent: 34.2, maleRatio: 0 },
    { label: 'Trimester III', percent: 27.8, maleRatio: 0 },
    { label: 'Kehamilan Risiko Tinggi', percent: 6.5, maleRatio: 0 },
    { label: 'Nifas / Pasca Persalinan', percent: 2.9, maleRatio: 0 },
  ],
};

export function getDefaultRawData(category) {
  const data = DEFAULT_STATISTIK_DATA[category];
  return data ? JSON.parse(JSON.stringify(data)) : [];
}

export const CHART_COLORS = [
  '#9C27B0',
  '#E91E63',
  '#2196F3',
  '#4CAF50',
  '#FF9800',
  '#00BCD4',
  '#795548',
  '#607D8B',
];

export const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

export const staggerContainer = {
  animate: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export const staggerItem = {
  initial: { opacity: 0, x: -12 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

export function AnimatedNumber({ value, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(v) {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('id-ID');
      },
    });
    return () => controls.stop();
  }, [value]);

  return (
    <span ref={ref} className={className}>
      0
    </span>
  );
}

export function AnimatedPercent({ value, delay = 0, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 0.75,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(v) {
        if (ref.current) ref.current.textContent = `${v.toFixed(1)}%`;
      },
    });
    return () => controls.stop();
  }, [value, delay]);

  return (
    <span ref={ref} className={className}>
      0%
    </span>
  );
}

export function buildRowsFromPercent(rawRows, baseTotal, colors = CHART_COLORS) {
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
        label: row.label,
        male: row.male,
        female: row.female,
        total,
        percent: row.percent ?? (activeBaseTotal > 0 ? Math.round((total / activeBaseTotal) * 1000) / 10 : 0),
        color: colors[idx % colors.length],
      };
    }

    const total = Math.round((baseTotal * row.percent) / 100);
    const male = Math.round(total * (row.maleRatio ?? 0.5));
    const female = total - male;

    return {
      label: row.label,
      male,
      female,
      total,
      percent: row.percent,
      color: colors[idx % colors.length],
    };
  });
}

export function SelectDropdown({ value, options, onChange, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-700 rounded-lg pl-4 pr-9 py-2.5 text-[13px] font-medium text-gray-800 dark:text-gray-100 cursor-pointer hover:border-gray-300 dark:hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#2196F3]/20 focus:border-[#2196F3] transition-colors"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-white dark:bg-[#1a1a1e] text-gray-850 dark:text-gray-100">
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2196F3] pointer-events-none"
        strokeWidth={2.5}
      />
    </div>
  );
}

export function SectionCard({ title, children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`statistik-section-card bg-white dark:bg-[#1a1a1e] rounded-2xl border border-gray-100 dark:border-gray-850 shadow-sm p-5 md:p-6 ${className}`}
    >
      <h3 className="text-[15px] md:text-base font-bold text-gray-900 dark:text-gray-100 font-serif mb-5">{title}</h3>
      {children}
    </motion.div>
  );
}

const DONUT_SIZE = 220;
const DONUT_STROKE = 42;
const DONUT_RADIUS = (DONUT_SIZE - DONUT_STROKE) / 2;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function DonutChart({ rows, total, unit, centerSublabel = 'Kategori' }) {
  const activeRows = rows.filter((r) => r.percent > 0);
  const categoryCount = rows.filter((r) => r.total > 0).length;
  const segments = activeRows.reduce((acc, row, idx) => {
    const dash = (row.percent / 100) * DONUT_CIRCUMFERENCE;
    const offset = idx === 0 ? 0 : acc[idx - 1].offset + acc[idx - 1].dash;
    const rotation = (offset / DONUT_CIRCUMFERENCE) * 360 - 90;
    acc.push({ row, dash, rotation, offset });
    return acc;
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-8">
      <motion.div
        className="relative shrink-0"
        initial={{ opacity: 0, scale: 0.85, rotate: -20 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <svg width={DONUT_SIZE} height={DONUT_SIZE} className="drop-shadow-sm">
          <circle
            cx={DONUT_SIZE / 2}
            cy={DONUT_SIZE / 2}
            r={DONUT_RADIUS}
            fill="none"
            className="statistik-donut-track stroke-gray-100 dark:stroke-gray-850"
            strokeWidth={DONUT_STROKE}
          />
          {segments.map(({ row, dash, rotation }, idx) => (
            <motion.circle
              key={row.label}
              cx={DONUT_SIZE / 2}
              cy={DONUT_SIZE / 2}
              r={DONUT_RADIUS}
              fill="none"
              stroke={row.color}
              strokeWidth={DONUT_STROKE}
              strokeLinecap="butt"
              transform={`rotate(${rotation} ${DONUT_SIZE / 2} ${DONUT_SIZE / 2})`}
              initial={{ strokeDasharray: `0 ${DONUT_CIRCUMFERENCE}` }}
              animate={{ strokeDasharray: `${dash} ${DONUT_CIRCUMFERENCE}` }}
              transition={{
                duration: 0.9,
                delay: idx * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          ))}
        </svg>
        <motion.div
          className="statistik-donut-center absolute inset-[28%] bg-white dark:bg-[#151518] rounded-full flex flex-col items-center justify-center shadow-inner dark:shadow-black/60"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.35, duration: 0.45, type: 'spring', stiffness: 200 }}
        >
          <span className="statistik-donut-center__muted text-[11px] text-gray-400 dark:text-gray-500 font-medium">Total</span>
          <AnimatedNumber
            value={categoryCount}
            className="statistik-donut-center__value text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 tabular-nums"
          />
          <span className="statistik-donut-center__muted text-[10px] text-gray-400 dark:text-gray-500">{centerSublabel}</span>
        </motion.div>
      </motion.div>

      <motion.div
        className="statistik-donut-legend flex-1 w-full sm:max-w-[280px] bg-gray-50/80 dark:bg-gray-900/30 rounded-xl border border-gray-100 dark:border-gray-800 p-4 space-y-3"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {rows.map((row, idx) => (
          <motion.div
            key={row.label}
            variants={staggerItem}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <motion.span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: row.color }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2 + idx * 0.08, type: 'spring', stiffness: 300 }}
              />
              <span className="statistik-donut-legend__label text-[13px] font-medium text-gray-700 dark:text-gray-300 truncate">
                {row.label}
              </span>
            </div>
            <AnimatedPercent
              value={row.percent}
              delay={0.15 + idx * 0.08}
              className="statistik-donut-legend__percent text-[13px] font-bold text-gray-900 dark:text-gray-100 tabular-nums shrink-0"
            />
          </motion.div>
        ))}
        <motion.div
          variants={staggerItem}
          className="statistik-donut-legend__divider pt-3 border-t border-gray-200 dark:border-gray-800 flex justify-between text-[12px]"
        >
          <span className="statistik-donut-legend__footer-label text-gray-500 dark:text-gray-400">Jumlah {unit}</span>
          <AnimatedNumber
            value={total}
            className="statistik-donut-legend__footer-value font-bold text-gray-800 dark:text-gray-200 tabular-nums"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

export function HighlightCards({ rows, totals, config, showGenderCards = true }) {
  const topRow = [...rows].sort((a, b) => b.total - a.total)[0];
  const malePercent = totals.grand > 0 ? ((totals.male / totals.grand) * 100).toFixed(1) : '0';
  const femalePercent = totals.grand > 0 ? ((totals.female / totals.grand) * 100).toFixed(1) : '0';

  const cards = [
    {
      title: config.highlightMost,
      value: topRow?.total ?? 0,
      unit: config.unit,
      badge: `${topRow?.percent ?? 0}%`,
      sub: topRow ? `(${topRow.label})` : '',
      subColor: 'text-[#2196F3] dark:text-[#64B5F6]',
    },
    ...(showGenderCards
      ? [
          {
            title: 'Jumlah Laki-laki',
            value: totals.male,
            unit: config.unit,
            badge: `${malePercent}%`,
            sub: '',
          },
          {
            title: 'Jumlah Perempuan',
            value: totals.female,
            unit: config.unit,
            badge: `${femalePercent}%`,
            sub: '',
          },
        ]
      : []),
    {
      title: config.highlightTotal,
      value: totals.grand,
      unit: config.unit,
      badge: null,
      sub: '',
    },
  ];

  return (
    <motion.div
      className={`grid gap-4 ${
        showGenderCards ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2'
      }`}
      variants={staggerContainer}
      initial="initial"
      animate="animate"
    >
      {cards.map((card, idx) => (
        <motion.div
          key={card.title}
          variants={staggerItem}
          whileHover={{ y: -4, boxShadow: '0 12px 24px -8px rgba(0,0,0,0.12)' }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="statistik-highlight-card relative bg-white dark:bg-[#1a1a1e] rounded-xl border border-gray-100 dark:border-gray-850 p-4 md:p-5 shadow-sm"
        >
          {card.badge && (
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + idx * 0.1, type: 'spring', stiffness: 260 }}
              className="absolute top-3 right-3 text-[11px] font-bold text-white bg-[#2196F3] px-2 py-0.5 rounded-md"
            >
              {card.badge}
            </motion.span>
          )}
          <p className="statistik-highlight-card__title text-[12px] font-semibold text-gray-500 dark:text-gray-400 mb-2 pr-14">
            {card.title}
          </p>
          <p className="statistik-highlight-card__value text-2xl md:text-[28px] font-bold text-gray-900 dark:text-gray-100 tabular-nums leading-none">
            <AnimatedNumber value={card.value} />
          </p>
          <p className="statistik-highlight-card__unit text-[13px] text-gray-500 dark:text-gray-400 mt-1">
            {card.unit}
            {card.sub && <span className={`ml-1 font-semibold ${card.subColor}`}>{card.sub}</span>}
          </p>
        </motion.div>
      ))}
    </motion.div>
  );
}

function SortableTh({ label, onClick, align = 'left' }) {
  return (
    <th className={`px-4 py-3.5 font-bold text-gray-700 dark:text-gray-300 ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 hover:text-[#2196F3] transition-colors ${align === 'right' ? 'ml-auto' : ''}`}
      >
        {label}
        <ChevronsUpDown className="w-3.5 h-3.5 text-[#2196F3]" />
      </button>
    </th>
  )
}

export function StatisticsTable({ rows, config, searchPlaceholder = 'Cari nama kategori' }) {
  const [search, setSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState('label');
  const [sortDir, setSortDir] = useState('asc');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let data = [...rows];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      data = data.filter((r) => r.label.toLowerCase().includes(q));
    }
    data.sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'label') return mul * a.label.localeCompare(b.label);
      return mul * ((a[sortKey] ?? 0) - (b[sortKey] ?? 0));
    });
    return data;
  }, [rows, searchQuery, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (setSearchQuery(search), setPage(1))}
          placeholder={searchPlaceholder}
          className="flex-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111] text-gray-850 dark:text-gray-100 rounded-lg px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2196F3]/20 dark:focus:ring-blue-900/30 focus:border-[#2196F3] transition-colors"
        />
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setSearchQuery(search);
            setPage(1);
          }}
          className="px-5 py-2.5 bg-[#2196F3] hover:bg-[#1976D2] text-white text-[13px] font-semibold rounded-lg transition-colors shrink-0"
        >
          Cari
        </motion.button>
      </div>

      <div className="statistik-table-wrap overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-800">
        <table className="statistik-table w-full text-left text-[13px]">
          <thead>
            <tr className="bg-gray-50 dark:bg-[#151518] border-b border-gray-100 dark:border-gray-800">
              <SortableTh label="Kategori" onClick={() => toggleSort('label')} />
              <SortableTh label="Laki-laki" onClick={() => toggleSort('male')} align="right" />
              <SortableTh label="Perempuan" onClick={() => toggleSort('female')} align="right" />
              <SortableTh label={config.amountLabel} onClick={() => toggleSort('total')} align="right" />
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout">
              {paged.map((row, idx) => (
                <motion.tr
                  key={row.label}
                  layout
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  className={`border-b border-gray-50 dark:border-gray-850/60 last:border-0 ${idx % 2 === 0 ? 'bg-white dark:bg-[#1a1a1e]' : 'bg-gray-50/30 dark:bg-[#1e1e24]/10'} hover:bg-gray-50/50 dark:hover:bg-gray-800/10 transition-colors`}
                >
                  <td className="px-4 py-3.5 font-medium text-gray-800 dark:text-gray-200">{row.label}</td>
                  <td className="px-4 py-3.5 text-right text-gray-600 dark:text-gray-400 tabular-nums">{row.male.toLocaleString('id-ID')}</td>
                  <td className="px-4 py-3.5 text-right text-gray-600 dark:text-gray-400 tabular-nums">{row.female.toLocaleString('id-ID')}</td>
                  <td className="px-4 py-3.5 text-right font-semibold text-gray-900 dark:text-gray-100 tabular-nums">{row.total.toLocaleString('id-ID')}</td>
                </motion.tr>
              ))}
            </AnimatePresence>
            {paged.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-gray-400 dark:text-gray-500">
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                    Tidak ada data yang cocok dengan pencarian.
                  </motion.span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[12px] text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-2">
          <span>Tampilkan</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="border border-gray-200 dark:border-gray-700 rounded-md px-2 py-1 text-gray-700 dark:text-gray-300 bg-white dark:bg-[#111]"
          >
            {[5, 10, 20].map((n) => (
              <option key={n} value={n} className="bg-white dark:bg-[#111]">
                {n}
              </option>
            ))}
          </select>
          <span>data</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Halaman {safePage} dari {totalPages}</span>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-1.5 rounded-md border border-gray-200 dark:border-gray-750 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-650 dark:text-gray-400"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="p-1.5 rounded-md border border-gray-200 dark:border-gray-750 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-650 dark:text-gray-400"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProgramTabs({ programs, activeId, onChange, layoutId = 'statistik-program-tab' }) {
  return (
    <div className="flex flex-wrap gap-2 p-1 bg-gray-100 dark:bg-gray-900 rounded-xl w-fit max-w-full">
      {programs.map((prog) => {
        const isActive = activeId === prog.id;
        return (
          <button
            key={prog.id}
            type="button"
            onClick={() => onChange(prog.id)}
            className={`relative px-3 sm:px-4 py-2.5 rounded-lg text-[12px] sm:text-[13px] font-semibold transition-colors whitespace-nowrap ${
              isActive ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 bg-white dark:bg-[#1a1a1e] rounded-lg shadow-sm border border-gray-200 dark:border-gray-800"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10">{prog.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// Helpers for admin/editor: persist custom RAW data to localStorage under key 'statistik_custom_data'
export function loadCustomRawData(year, category) {
  try {
    const raw = localStorage.getItem('statistik_custom_data');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.[year]?.[category] ?? null;
  } catch (e) {
    console.error('Failed to load custom statistik data', e);
    return null;
  }
}

export function saveCustomRawData(year, category, data) {
  try {
    const raw = localStorage.getItem('statistik_custom_data');
    const parsed = raw ? JSON.parse(raw) : {};
    parsed[year] = parsed[year] || {};
    parsed[year][category] = data;
    localStorage.setItem('statistik_custom_data', JSON.stringify(parsed));
  } catch (e) {
    console.error('Failed to save custom statistik data', e);
  }
}

export function removeCustomRawData(year, category) {
  try {
    const raw = localStorage.getItem('statistik_custom_data');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed?.[year]) {
      delete parsed[year][category];
      // clean empty year
      if (Object.keys(parsed[year]).length === 0) delete parsed[year];
    }
    localStorage.setItem('statistik_custom_data', JSON.stringify(parsed));
  } catch (e) {
    console.error('Failed to remove custom statistik data', e);
  }
}

import { useState, useEffect, useMemo } from 'react'
import {
  Users,
  Activity,
  Package,
  TrendingUp,
  Download,
  Info,
  Calendar,
  HeartPulse,
  Heart,
  Sliders,
  MapPin,
  ArrowUpRight,
  Database,
  Plus,
  Trash2,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  GraduationCap,
  Briefcase,
  Compass,
  Droplet,
  ShieldCheck,
  Baby,
  Smile,
  HelpCircle,
  FileSpreadsheet,
  Check
} from 'lucide-react'
import AdminLayout from '../components/AdminLayout'
import { api } from '../lib/api'
import { DEFAULT_STATISTIK_DATA } from '../components/statistik/statistikShared'

// Metadata mapping for categories
const CATEGORY_METADATA = {
  'status-kawin': {
    label: 'Status Perkawinan',
    icon: Heart,
    description: 'Statistik status perkawinan warga (Belum Kawin, Kawin, Cerai Hidup/Mati).',
    chartType: 'donut',
    group: 'demografi',
    unit: 'Penduduk',
  },
  'pekerjaan': {
    label: 'Pekerjaan & Penghidupan',
    icon: Briefcase,
    description: 'Distribusi mata pencaharian warga (Swasta, Wiraswasta, PNS, Petani).',
    chartType: 'bar',
    group: 'demografi',
    unit: 'Penduduk',
  },
  'agama': {
    label: 'Agama & Kepercayaan',
    icon: Compass,
    description: 'Daftar pemeluk agama dan kepercayaan di wilayah kecamatan.',
    chartType: 'donut',
    group: 'demografi',
    unit: 'Penduduk',
  },
  'kepala-keluarga': {
    label: 'Kepala Keluarga (Gender)',
    icon: Users,
    description: 'Perbandingan jumlah KK yang dipimpin oleh Laki-laki vs Perempuan.',
    chartType: 'donut',
    group: 'demografi',
    unit: 'KK',
  },
  'pendidikan': {
    label: 'Tingkat Pendidikan',
    icon: GraduationCap,
    description: 'Jenjang pendidikan terakhir warga (SD, SMP, SMA, Diploma/S1, S2/S3).',
    chartType: 'bar',
    group: 'demografi',
    unit: 'Penduduk',
  },
  'golongan-darah': {
    label: 'Golongan Darah',
    icon: Droplet,
    description: 'Distribusi kepemilikan golongan darah warga (A, B, O, AB).',
    chartType: 'donut',
    group: 'demografi',
    unit: 'Penduduk',
  },
  'kelas-sosial': {
    label: 'Kelas Sosial & Kesejahteraan',
    icon: Smile,
    description: 'Tingkat kesejahteraan ekonomi keluarga (Prasejahtera, Menengah, Atas).',
    chartType: 'donut',
    group: 'demografi',
    unit: 'Keluarga',
  },
  'piramida-penduduk': {
    label: 'Piramida Penduduk',
    icon: Users,
    description: 'Struktur kelompok umur warga dipisahkan berdasarkan gender.',
    chartType: 'pyramid',
    group: 'demografi',
    unit: 'Penduduk',
  },
  'raskin': {
    label: 'Penerima Raskin / Rastra',
    icon: FileSpreadsheet,
    description: 'Status penyaluran beras bantuan miskin bagi keluarga pra-sejahtera.',
    chartType: 'donut',
    group: 'sosial_kesehatan',
    unit: 'KK',
  },
  'buruh-migran': {
    label: 'Buruh Migran (PMI)',
    icon: Users,
    description: 'Pekerja migran Indonesia asal daerah terdata aktif secara resmi.',
    chartType: 'donut',
    group: 'sosial_kesehatan',
    unit: 'Penduduk',
  },
  'jamkesmas': {
    label: 'Jaminan Kesehatan (Jamkesmas)',
    icon: ShieldCheck,
    description: 'Cakupan kepesertaan jaminan kesehatan nasional warga.',
    chartType: 'donut',
    group: 'sosial_kesehatan',
    unit: 'Penduduk',
  },
  'gizi-buruk': {
    label: 'Balita Gizi Buruk & Stunting',
    icon: Baby,
    description: 'Data intervensi gizi buruk dan kasus stunting balita.',
    chartType: 'donut',
    group: 'sosial_kesehatan',
    unit: 'Anak',
  },
  'kehamilan': {
    label: 'Kehamilan Ibu Hamil',
    icon: Baby,
    description: 'Data statistik kehamilan ibu per trimester dan risiko tinggi.',
    chartType: 'donut',
    group: 'sosial_kesehatan',
    unit: 'Ibu Hamil',
  },
}

// ─── Live Preview Sub-components inside Modal ───

function ModalDonutPreview({ rows }) {
  const validRows = rows.filter(r => (Number(r.percent) || 0) > 0)
  const radius = 50
  const strokeWidth = 14
  const circumference = 2 * Math.PI * radius // ~314.16
  
  let currentOffset = 0
  
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth={strokeWidth} />
          {validRows.map((row, idx) => {
            const val = Number(row.percent) || 0
            const dashArray = `${(val / 100) * circumference} ${circumference}`
            const dashOffset = -currentOffset
            currentOffset += (val / 100) * circumference
            
            const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6366F1', '#14B8A6']
            const color = colors[idx % colors.length]
            
            return (
              <circle
                key={idx}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                className="transition-all duration-350 ease-out"
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kategori</span>
          <span className="text-xl font-extrabold text-slate-800 dark:text-white leading-none mt-0.5">{validRows.length}</span>
        </div>
      </div>
      
      {/* Compact Legend Grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 w-full text-[10px] max-h-32 overflow-y-auto pr-1">
        {rows.map((row, idx) => {
          const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6366F1', '#14B8A6']
          const color = colors[idx % colors.length]
          return (
            <div key={idx} className="flex items-center justify-between gap-1 border-b border-slate-100/40 dark:border-slate-800/40 pb-1">
              <span className="truncate max-w-[90px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                {row.label || `Baris ${idx+1}`}
              </span>
              <span className="font-extrabold text-slate-800 dark:text-white shrink-0">{Number(row.percent || 0).toFixed(1)}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ModalBarPreview({ rows }) {
  const maxVal = Math.max(...rows.map(r => Number(r.percent) || 0), 1)
  return (
    <div className="flex flex-col gap-3.5 w-full max-h-64 overflow-y-auto pr-1">
      {rows.map((row, idx) => {
        const val = Number(row.percent) || 0
        const widthPercent = `${(val / maxVal) * 100}%`
        return (
          <div key={idx} className="space-y-1 text-[11px]">
            <div className="flex justify-between font-bold text-slate-600 dark:text-slate-400">
              <span className="truncate max-w-[150px]">{row.label || `Baris ${idx+1}`}</span>
              <span>{val.toFixed(1)}%</span>
            </div>
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden shadow-inner">
              <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg transition-all duration-500 ease-out" style={{ width: widthPercent }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function ModalPyramidPreview({ rows }) {
  const maxVal = Math.max(...rows.flatMap(r => [Number(r.male) || 0, Number(r.female) || 0]), 1)
  return (
    <div className="flex flex-col gap-1.5 w-full max-h-64 overflow-y-auto pr-1">
      <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase px-2 mb-2">
        <span>Laki-Laki</span>
        <span>Umur</span>
        <span>Perempuan</span>
      </div>
      {rows.map((row, idx) => {
        const mVal = Number(row.male) || 0
        const fVal = Number(row.female) || 0
        const mPercent = `${(mVal / maxVal) * 90}%`
        const fPercent = `${(fVal / maxVal) * 90}%`
        
        return (
          <div key={idx} className="flex items-center gap-2 h-5 text-[10px]">
            <div className="flex-1 flex justify-end items-center gap-1.5">
              <span className="text-slate-400 dark:text-slate-500 tabular-nums">{mVal.toLocaleString('id-ID')}</span>
              <div className="flex-1 flex justify-end h-2.5">
                <div className="bg-blue-500 rounded-l-sm transition-all duration-500 ease-out" style={{ width: mPercent }} />
              </div>
            </div>
            
            <span className="text-slate-700 dark:text-slate-400 w-12 text-center font-bold truncate">{row.label || `Baris ${idx+1}`}</span>
            
            <div className="flex-1 flex justify-start items-center gap-1.5">
              <div className="flex-1 flex justify-start h-2.5">
                <div className="bg-pink-500 rounded-r-sm transition-all duration-500 ease-out" style={{ width: fPercent }} />
              </div>
              <span className="text-slate-400 dark:text-slate-500 tabular-nums">{fVal.toLocaleString('id-ID')}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function KecamatanStatistikPage() {
  const [activeTab, setActiveTab] = useState('summary')
  const [selectedYear, setSelectedYear] = useState('2024')

  // Redesigned: holds all custom statistics retrieved from DB for the selected year at once
  const [allCustomData, setAllCustomData] = useState({})
  const [dashboardLoading, setDashboardLoading] = useState(false)

  // Modal editor states
  const [showEditorModal, setShowEditorModal] = useState(false)
  const [editYear, setEditYear] = useState('2024')
  const [editCategory, setEditCategory] = useState('status-kawin')
  const [editRows, setEditRows] = useState([])
  
  // Modal feedback
  const [modalLoading, setModalLoading] = useState(false)
  const [modalError, setModalError] = useState('')
  const [modalSuccess, setModalSuccess] = useState('')

  // Table demographic sebaran data (mockup info for Cibeureum summary)
  const sebaranDesa = [
    { nama: 'Desa Maju Jaya', laki: '4.210', perempuan: '4.180', total: '8.390', kepadatan: '1.250 /km²', status: 'Stabil', statusColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/50' },
    { nama: 'Desa Suka Makmur', laki: '3.850', perempuan: '3.920', total: '7.770', kepadatan: '980 /km²', status: 'Bertumbuh', statusColor: 'bg-blue-50 text-blue-700 dark:bg-blue-950/35 dark:text-blue-300 border border-blue-100 dark:border-blue-900/50' },
    { nama: 'Desa Bukit Tinggi', laki: '2.100', perempuan: '2.050', total: '4.150', kepadatan: '450 /km²', status: 'Stabil', statusColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/50' },
    { nama: 'Desa Lembah Hijau', laki: '5.640', perempuan: '5.420', total: '11.060', kepadatan: '2.140 /km²', status: 'Padat', statusColor: 'bg-amber-50 text-amber-700 dark:bg-amber-950/35 dark:text-amber-300 border border-amber-100 dark:border-amber-900/50' }
  ]

  // Default Mockup display values if DB is empty
  const defaultAgeData = [
    { range: '0-14', value: 15, label: '0-14 Tahun' },
    { range: '15-24', value: 20, label: '15-24 Tahun' },
    { range: '25-54', value: 40, label: '25-54 Tahun' },
    { range: '55-64', value: 15, label: '55-64 Tahun' },
    { range: '65+', value: 10, label: '65+ Tahun' }
  ]

  const defaultMarriageData = [
    { label: 'Menikah', value: 72, color: '#3B82F6' },
    { label: 'Belum Menikah', value: 24, color: '#60A5FA' },
    { label: 'Cerai', value: 4, color: '#93C5FD' }
  ]

  // Fetch all custom data status for the selected year
  const fetchCustomDataStatus = async () => {
    setDashboardLoading(true)
    try {
      const res = await api.get('/statistik/custom/auth', { params: { year: selectedYear } })
      setAllCustomData(res.data?.data ?? {})
    } catch {
      setAllCustomData({})
    } finally {
      setDashboardLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomDataStatus()
  }, [selectedYear])

  // Extract variables for dashboard summary (Marriage & Age)
  const dbMarriageStats = useMemo(() => {
    const data = allCustomData['status-kawin']
    if (data && Array.isArray(data)) {
      return data.map((r, idx) => ({
        label: r.label,
        value: Math.round(Number(r.percent) || 0),
        color: idx === 0 ? '#3B82F6' : idx === 1 ? '#60A5FA' : idx === 2 ? '#93C5FD' : '#C7D2FE'
      }))
    }
    return null
  }, [allCustomData])

  const dbAgeStats = useMemo(() => {
    const data = allCustomData['piramida-penduduk']
    if (data && Array.isArray(data)) {
      const totalPeople = data.reduce((sum, r) => sum + (Number(r.male) || 0) + (Number(r.female) || 0), 0)
      if (totalPeople > 0) {
        return [
          { range: '0-14', value: Math.round((data.filter(r => ['0-4', '5-9', '10-14'].includes(r.label)).reduce((sum, r) => sum + Number(r.male) + Number(r.female), 0) / totalPeople) * 100) },
          { range: '15-24', value: Math.round((data.filter(r => ['15-19', '20-24'].includes(r.label)).reduce((sum, r) => sum + Number(r.male) + Number(r.female), 0) / totalPeople) * 100) },
          { range: '25-54', value: Math.round((data.filter(r => ['25-29', '30-34', '35-39', '40-44', '45-49', '50-54'].includes(r.label)).reduce((sum, r) => sum + Number(r.male) + Number(r.female), 0) / totalPeople) * 100) },
          { range: '55-64', value: Math.round((data.filter(r => ['55-59', '60-64'].includes(r.label)).reduce((sum, r) => sum + Number(r.male) + Number(r.female), 0) / totalPeople) * 100) },
          { range: '65+', value: Math.round((data.filter(r => ['65-69', '70-74', '75+'].includes(r.label)).reduce((sum, r) => sum + Number(r.male) + Number(r.female), 0) / totalPeople) * 100) }
        ]
      }
    }
    return null
  }, [allCustomData])

  const displayMarriageData = dbMarriageStats || defaultMarriageData
  const displayAgeData = dbAgeStats || defaultAgeData

  // Bantuan Sosial Data
  const bantuanSosialCards = [
    { label: 'PENERIMA PKH', value: '1.240', unit: 'KK', change: '+1.2% MoM', icon: Users, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/30' },
    { label: 'DISTRIBUSI RASKIN', value: '4.850', unit: 'Paket', change: '100% Salur', icon: Package, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30' },
    { label: 'PENERIMA BPNT', value: '2.940', unit: 'Keluarga', change: 'Aktif', icon: HeartPulse, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/30' }
  ]

  // Kesehatan Data
  const kesehatanCards = [
    { label: 'PREVALENSI STUNTING', value: '4.2%', unit: 'Angka Kasus', change: '-0.8% YoY', icon: Activity, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' },
    { label: 'POSYANDU AKTIF', value: '24', unit: 'Fasilitas', change: '100% Operasional', icon: Calendar, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/30' },
    { label: 'BPJS KESEHATAN', value: '94.8%', unit: 'Cakupan Warga', change: 'Universal Health Coverage', icon: Heart, color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/30' }
  ]

  // Check if current year contains any custom configuration
  const customDataCount = Object.keys(allCustomData).length

  // Load editor data on selection change
  const loadEditorData = async () => {
    setModalLoading(true)
    setModalError('')
    try {
      const res = await api.get('/statistik/custom/auth', { params: { year: editYear, category: editCategory } })
      if (res.data?.data && Array.isArray(res.data.data)) {
        setEditRows(res.data.data)
      } else {
        // Fallback to default template in statistikShared
        const template = DEFAULT_STATISTIK_DATA[editCategory]
        setEditRows(template ? JSON.parse(JSON.stringify(template)) : [])
      }
    } catch {
      setModalError('Gagal memuat data sumber statistik.')
    } finally {
      setModalLoading(false)
    }
  }

  useEffect(() => {
    if (showEditorModal) {
      loadEditorData()
    }
  }, [editYear, editCategory, showEditorModal])

  // Submit/Save custom statistics to database
  const handleSaveEditor = async (e) => {
    e.preventDefault()
    setModalError('')
    setModalSuccess('')
    setModalLoading(true)
    try {
      await api.post('/statistik/custom/auth', {
        year: editYear,
        category: editCategory,
        data: editRows
      })
      setModalSuccess('Data statistik berhasil disimpan ke database.')
      fetchCustomDataStatus()
      setTimeout(() => {
        setModalSuccess('')
      }, 3000)
    } catch {
      setModalError('Gagal menyimpan data statistik ke database.')
    } finally {
      setModalLoading(false)
    }
  }

  // Row modifiers inside modal
  const handleRowChange = (index, field, value) => {
    const next = [...editRows]
    next[index][field] = field === 'label' ? value : (value === '' ? '' : Number(value))
    setEditRows(next)
  }

  const handleAddRow = () => {
    setEditRows(prev => [...prev, { label: '', percent: 0, male: 0, female: 0 }])
  }

  const handleRemoveRow = (index) => {
    setEditRows(prev => prev.filter((_, idx) => idx !== index))
  }

  // Helper inside modal: Auto Percent Sum normalization
  const handleAutoPercentSum = () => {
    // Check if genders have valid non-zero values
    const totalGenders = editRows.map(r => (Number(r.male) || 0) + (Number(r.female) || 0))
    const grandGenders = totalGenders.reduce((a, b) => a + b, 0)
    
    let nextRows
    if (grandGenders > 0) {
      nextRows = editRows.map((row, idx) => ({
        ...row,
        percent: Math.round(((totalGenders[idx] / grandGenders) * 100) * 10) / 10
      }))
    } else {
      const currentPercents = editRows.map(r => Number(r.percent) || 0)
      const sumPercent = currentPercents.reduce((a, b) => a + b, 0)
      if (sumPercent > 0) {
        nextRows = editRows.map((row, idx) => ({
          ...row,
          percent: Math.round(((currentPercents[idx] / sumPercent) * 100) * 10) / 10
        }))
      } else {
        const equalVal = Math.round((100 / editRows.length) * 10) / 10
        nextRows = editRows.map(row => ({
          ...row,
          percent: equalVal
        }))
      }
    }
    setEditRows(nextRows)
  }

  // Helper inside modal: Distribute L/P equally
  const handleDistributeGender = () => {
    const next = editRows.map(row => {
      // If we don't have counts but have percentage, split an arbitrary value based on percent, e.g. base of 1000
      if (row.male === 0 && row.female === 0 && row.percent > 0) {
        const total = Math.round((1000 * row.percent) / 100)
        const half = Math.round(total / 2)
        return { ...row, male: half, female: total - half }
      } else {
        const total = (Number(row.male) || 0) + (Number(row.female) || 0)
        const half = Math.round(total / 2)
        return { ...row, male: half, female: total - half }
      }
    })
    setEditRows(next)
  }

  // Calculate sum of percent for modal preview validation
  const currentModalPercentSum = useMemo(() => {
    return editRows.reduce((a, b) => a + (Number(b.percent) || 0), 0)
  }, [editRows])

  const openSpecificCategory = (catId) => {
    setEditCategory(catId)
    setEditYear(selectedYear)
    setShowEditorModal(true)
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 md:gap-8">
        
        {/* Upper Dashboard Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#15161c] border border-slate-200/65 dark:border-slate-800/80 p-5 rounded-3xl shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-500" />
              <span className="text-[10px] font-extrabold text-blue-600 dark:text-blue-400 uppercase tracking-widest bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-md border border-blue-100 dark:border-blue-900/50">Admin Panel</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Pusat Data Statistik
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium">
              Kelola, monitor, dan sesuaikan data demografi wilayah kecamatan untuk portal publik.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Filter Year Select */}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none"
              >
                <option value="2025">Tahun 2025</option>
                <option value="2024">Tahun 2024</option>
                <option value="2023">Tahun 2023</option>
                <option value="2022">Tahun 2022</option>
              </select>
            </div>

            {/* Quick Editor Button */}
            <button
              onClick={() => {
                setEditYear(selectedYear)
                setShowEditorModal(true)
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-md shadow-blue-500/20 transition-all shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Kelola Data</span>
            </button>
          </div>
        </div>

        {/* Dynamic Tab Selector */}
        <div className="flex items-center p-1 bg-slate-100 dark:bg-[#15161c] border border-slate-200/50 dark:border-slate-800/80 rounded-2xl w-fit self-center md:self-start">
          {[
            { id: 'summary', label: 'Ringkasan Visual', count: null },
            { id: 'demografi', label: 'Data Demografi', count: 8 },
            { id: 'sosial_kesehatan', label: 'Sosial & Kesehatan', count: 5 }
          ].map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-[#252836] text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/50 dark:border-slate-700/60'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span className={`px-1.5 py-0.5 text-[9px] rounded-md ${
                    isActive ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* ─── TAB 1: SUMMARY PREVIEW ─── */}
        {activeTab === 'summary' && (
          <div className="space-y-8">
            
            {/* Database Status Alert Banner */}
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border text-xs font-bold transition-all ${
              customDataCount > 0
                ? 'bg-emerald-50/50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40'
                : 'bg-amber-50/50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200 dark:border-amber-900/40'
            }`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-2 h-2 rounded-full ${customDataCount > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`} />
                <span>
                  {customDataCount > 0
                    ? `✓ Tahun ${selectedYear}: Terdeteksi ${customDataCount} kategori menggunakan data kustom dari database.`
                    : `ℹ Tahun ${selectedYear}: Seluruh data saat ini menggunakan Mockup default. Klik tab "Data Demografi" untuk mengisi.`}
                </span>
              </div>
              {customDataCount === 0 && (
                <button
                  onClick={() => setActiveTab('demografi')}
                  className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-all cursor-pointer font-bold text-[10px]"
                >
                  Mulai Isi Data
                </button>
              )}
            </div>

            {/* Demographic Highlights */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {/* Total Warga */}
              <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex items-center gap-5 hover:shadow-md transition-all duration-300">
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/30 rounded-2xl flex items-center justify-center text-blue-500 shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      TOTAL PENDUDUK
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/20 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">
                      +2.4% MoM
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                      42.850
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-sans">
                      Jiwa
                    </span>
                  </div>
                </div>
              </div>

              {/* Sex ratio */}
              <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex items-center gap-5 hover:shadow-md transition-all duration-300">
                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl flex items-center justify-center text-indigo-500 shrink-0">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    <span>RASIO JENIS KELAMIN</span>
                    <span className="text-slate-700 dark:text-slate-400 font-bold">L: 51% · P: 49%</span>
                  </div>
                  <div className="w-full h-2.5 bg-pink-100 dark:bg-pink-950/35 rounded-full overflow-hidden mt-3.5 flex">
                    <div className="h-full bg-blue-500" style={{ width: '51%' }} />
                    <div className="h-full bg-pink-400" style={{ width: '49%' }} />
                  </div>
                </div>
              </div>

              {/* Growth rate */}
              <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex items-center gap-5 hover:shadow-md transition-all duration-300">
                <div className="w-12 h-12 bg-teal-50 dark:bg-teal-950/30 rounded-2xl flex items-center justify-center text-teal-500 shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      LAJU PERTUMBUHAN
                    </span>
                    <Info className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                      1.12%
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-sans">
                      % per tahun
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid gap-6 md:grid-cols-5">
              
              {/* Age Groups Bar Chart */}
              <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm md:col-span-3">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Struktur Usia Penduduk ({selectedYear})
                  </h3>
                  {dbAgeStats ? (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/30 text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">Data Kustom</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[9px] font-extrabold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">Template</span>
                  )}
                </div>

                <div className="relative h-64 w-full flex items-end justify-between px-2 pt-6">
                  {/* Grid lines */}
                  <div className="absolute inset-x-0 top-0 bottom-8 flex flex-col justify-between pointer-events-none opacity-45 dark:opacity-25">
                    <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                    <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                    <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                    <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                  </div>

                  {/* Columns */}
                  {displayAgeData.map((d) => {
                    const heightPercent = `${d.value * 2}%`
                    return (
                      <div key={d.range} className="flex flex-col items-center gap-3 w-12 group relative z-10">
                        <div className="absolute -top-7 scale-0 group-hover:scale-100 transition-all duration-200 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-lg">
                          {d.value}%
                        </div>
                        <div className="w-7 bg-slate-100 dark:bg-slate-800 rounded-full h-44 flex items-end overflow-hidden shadow-inner">
                          <div
                            className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-full transition-all duration-1000 ease-out"
                            style={{ height: heightPercent }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tight">
                          {d.range}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Marriage State Donut Chart */}
              <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm md:col-span-2 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Status Perkawinan
                  </h3>
                  {dbMarriageStats ? (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/30 text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">Data Kustom</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[9px] font-extrabold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">Template</span>
                  )}
                </div>

                <div className="flex flex-col items-center justify-center gap-6 py-2">
                  <div className="relative w-36 h-36">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="#F1F5F9" strokeWidth="3.6" className="dark:stroke-slate-800/80" />
                      
                      {/* Segment 1 */}
                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3B82F6" strokeWidth="3.6"
                        strokeDasharray={`${displayMarriageData[0]?.value || 72} ${100 - (displayMarriageData[0]?.value || 72)}`} strokeDashoffset="0" />

                      {/* Segment 2 */}
                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="#60A5FA" strokeWidth="3.6"
                        strokeDasharray={`${displayMarriageData[1]?.value || 24} ${100 - (displayMarriageData[1]?.value || 24)}`}
                        strokeDashoffset={`-${displayMarriageData[0]?.value || 72}`} />

                      {/* Segment 3 */}
                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="#93C5FD" strokeWidth="3.6"
                        strokeDasharray={`${displayMarriageData[2]?.value || 4} ${100 - (displayMarriageData[2]?.value || 4)}`}
                        strokeDashoffset={`-${(displayMarriageData[0]?.value || 72) + (displayMarriageData[1]?.value || 24)}`} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100 leading-none">
                        {displayMarriageData[0]?.value || 72}%
                      </span>
                      <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1">
                        {displayMarriageData[0]?.label || 'MENIKAH'}
                      </span>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="w-full space-y-2.5">
                    {displayMarriageData.map((d) => (
                      <div key={d.label} className="flex items-center justify-between text-xs font-semibold">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color || '#3B82F6' }} />
                          <span className="truncate max-w-[120px]">{d.label}</span>
                        </div>
                        <span className="font-extrabold text-slate-800 dark:text-white">{d.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Trend Chart */}
            <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Tren Pertumbuhan Penduduk
                  </h3>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                    Histori penambahan penduduk dalam 10 tahun terakhir.
                  </p>
                </div>

                <div className="flex items-center gap-5">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-1 bg-blue-500 rounded-full" />
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Kelahiran</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-0.5 border-t border-dashed border-red-500" />
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Kematian</span>
                  </div>
                </div>
              </div>

              {/* Area SVG Chart */}
              <div className="relative w-full h-56 pt-2">
                <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="birthGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  <line x1="0" y1="5" x2="100" y2="5" stroke="#E2E8F0" strokeWidth="0.1" className="dark:stroke-slate-800/60" />
                  <line x1="0" y1="15" x2="100" y2="15" stroke="#E2E8F0" strokeWidth="0.1" className="dark:stroke-slate-800/60" />
                  <line x1="0" y1="25" x2="100" y2="25" stroke="#E2E8F0" strokeWidth="0.1" className="dark:stroke-slate-800/60" />

                  <path d="M 0 24 Q 20 23, 40 16 T 80 10 T 100 12 L 100 30 L 0 30 Z" fill="url(#birthGradient)" />
                  <path d="M 0 24 Q 20 23, 40 16 T 80 10 T 100 12" fill="none" stroke="#3B82F6" strokeWidth="0.5" strokeLinecap="round" />
                  <path d="M 0 28 Q 20 28, 40 26 T 80 27 T 100 24" fill="none" stroke="#EF4444" strokeWidth="0.4" strokeDasharray="1,1" strokeLinecap="round" />
                </svg>

                <div className="absolute inset-x-0 bottom-0 flex justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500 px-1 pt-2">
                  <span>2016</span>
                  <span>2018</span>
                  <span>2020</span>
                  <span>2022</span>
                  <span>2024</span>
                  <span>2026</span>
                </div>
              </div>
            </div>

            {/* Village Summary List */}
            <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl shadow-sm overflow-hidden relative group/table">
              <div className="p-6 flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/80">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Sebaran Penduduk Per Desa
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                      <th className="px-6 py-4 font-bold uppercase tracking-wider">NAMA DESA</th>
                      <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">LAKI-LAKI</th>
                      <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">PEREMPUAN</th>
                      <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">TOTAL</th>
                      <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">KEPADATAN</th>
                      <th className="px-6 py-4 font-bold uppercase tracking-wider">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {sebaranDesa.map((row) => (
                      <tr key={row.nama} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                        <td className="px-6 py-4.5 font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{row.nama}</span>
                        </td>
                        <td className="px-6 py-4.5 font-semibold text-slate-600 dark:text-slate-400 text-right tabular-nums">{row.laki}</td>
                        <td className="px-6 py-4.5 font-semibold text-slate-600 dark:text-slate-400 text-right tabular-nums">{row.perempuan}</td>
                        <td className="px-6 py-4.5 font-bold text-slate-900 dark:text-white text-right tabular-nums">{row.total}</td>
                        <td className="px-6 py-4.5 font-semibold text-slate-700 dark:text-slate-400 text-right tabular-nums">{row.kepadatan}</td>
                        <td className="px-6 py-4.5">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${row.statusColor}`}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 2: DATA DEMOGRAFI GRID ─── */}
        {activeTab === 'demografi' && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(CATEGORY_METADATA)
              .filter(([_, meta]) => meta.group === 'demografi')
              .map(([catId, meta]) => {
                const Icon = meta.icon
                const hasCustomData = !!allCustomData[catId] && allCustomData[catId].length > 0
                const recordCount = hasCustomData ? allCustomData[catId].length : 0

                // Find top demographic class if custom data is active
                const topRecordText = (() => {
                  if (!hasCustomData) return 'Template Mockup Default'
                  const dataCopy = [...allCustomData[catId]]
                  if (catId === 'piramida-penduduk') {
                    const total = dataCopy.reduce((sum, r) => sum + (Number(r.male) || 0) + (Number(r.female) || 0), 0)
                    return `Total: ${total.toLocaleString('id-ID')} Penduduk`
                  }
                  dataCopy.sort((a, b) => (Number(b.percent) || 0) - (Number(a.percent) || 0))
                  return `Terbanyak: ${dataCopy[0]?.label || '-'} (${Number(dataCopy[0]?.percent || 0).toFixed(1)}%)`
                })()

                return (
                  <div
                    key={catId}
                    className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[190px]"
                  >
                    <div>
                      {/* Card Header & Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/30 rounded-xl flex items-center justify-center text-blue-500 shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        
                        {hasCustomData ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/50 text-[10px] font-bold">
                            <CheckCircle className="w-3 h-3 text-emerald-500" />
                            <span>Kustom</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-50 text-slate-400 dark:bg-slate-900 dark:text-slate-500 border border-slate-200/50 dark:border-slate-800/80 text-[10px] font-bold">
                            <span>Default</span>
                          </span>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="mt-3.5 space-y-1">
                        <h3 className="text-xs font-black text-slate-800 dark:text-white tracking-tight">{meta.label}</h3>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">{meta.description}</p>
                      </div>
                    </div>

                    {/* Card Footer & Direct Action */}
                    <div className="mt-5 pt-3 border-t border-slate-100/50 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400 font-bold truncate max-w-[150px]">{topRecordText}</span>
                      <button
                        onClick={() => openSpecificCategory(catId)}
                        className="flex items-center gap-1 text-xs font-extrabold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        <span>Kelola</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
          </div>
        )}

        {/* ─── TAB 3: SOCIAL & HEALTH GRID ─── */}
        {activeTab === 'sosial_kesehatan' && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(CATEGORY_METADATA)
              .filter(([_, meta]) => meta.group === 'sosial_kesehatan')
              .map(([catId, meta]) => {
                const Icon = meta.icon
                const hasCustomData = !!allCustomData[catId] && allCustomData[catId].length > 0

                // Find top demographic class if custom data is active
                const topRecordText = (() => {
                  if (!hasCustomData) return 'Template Mockup Default'
                  const dataCopy = [...allCustomData[catId]]
                  dataCopy.sort((a, b) => (Number(b.percent) || 0) - (Number(a.percent) || 0))
                  return `Terbanyak: ${dataCopy[0]?.label || '-'} (${Number(dataCopy[0]?.percent || 0).toFixed(1)}%)`
                })()

                return (
                  <div
                    key={catId}
                    className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[190px]"
                  >
                    <div>
                      {/* Card Header & Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/30 rounded-xl flex items-center justify-center text-indigo-500 shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        
                        {hasCustomData ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/50 text-[10px] font-bold">
                            <CheckCircle className="w-3 h-3 text-emerald-500" />
                            <span>Kustom</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-50 text-slate-400 dark:bg-slate-900 dark:text-slate-500 border border-slate-200/50 dark:border-slate-800/80 text-[10px] font-bold">
                            <span>Default</span>
                          </span>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="mt-3.5 space-y-1">
                        <h3 className="text-xs font-black text-slate-900 dark:text-white tracking-tight">{meta.label}</h3>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">{meta.description}</p>
                      </div>
                    </div>

                    {/* Card Footer & Direct Action */}
                    <div className="mt-5 pt-3 border-t border-slate-100/50 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400 font-bold truncate max-w-[150px]">{topRecordText}</span>
                      <button
                        onClick={() => openSpecificCategory(catId)}
                        className="flex items-center gap-1 text-xs font-extrabold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        <span>Kelola</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
          </div>
        )}

        {/* ─── REDESIGNED: STATISTIK DATA EDITOR SPLIT-SCREEN MODAL ─── */}
        {showEditorModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowEditorModal(false)} />
            
            <form
              onSubmit={handleSaveEditor}
              className="relative w-full max-w-6xl bg-white dark:bg-[#15161c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl z-10 grid grid-cols-1 lg:grid-cols-5 gap-6 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200"
            >
              
              {/* Left Side: Inputs & Table Form (3 Cols on Desktop) */}
              <div className="lg:col-span-3 space-y-6 flex flex-col justify-between">
                
                {/* Header Information */}
                <div>
                  <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-blue-500" />
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Editor Data Sumber
                      </h3>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setShowEditorModal(false)}
                      className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer lg:hidden"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Selector Controls for Category / Year inside modal */}
                  <div className="grid gap-3 sm:grid-cols-2 mt-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Tahun Target</label>
                      <select
                        value={editYear}
                        onChange={(e) => setEditYear(e.target.value)}
                        className="bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 rounded-xl text-xs text-slate-800 dark:text-slate-100 font-bold"
                      >
                        <option value="2025">2025</option>
                        <option value="2024">2024</option>
                        <option value="2023">2023</option>
                        <option value="2022">2022</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Kategori</label>
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 rounded-xl text-xs text-slate-800 dark:text-slate-100 font-bold"
                      >
                        {Object.entries(CATEGORY_METADATA).map(([id, meta]) => (
                          <option key={id} value={id}>{meta.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Notifications Panel */}
                {modalError && (
                  <div className="flex items-center gap-3 p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/40 rounded-2xl text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <p>{modalError}</p>
                  </div>
                )}

                {modalSuccess && (
                  <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/40 rounded-2xl text-xs font-semibold">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <p>{modalSuccess}</p>
                  </div>
                )}

                {/* Rows Editor Grid */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Indikator Data ({editRows.length} Baris)</span>
                    <div className="flex items-center gap-2">
                      {editCategory !== 'piramida-penduduk' && (
                        <button
                          type="button"
                          onClick={handleAutoPercentSum}
                          className="px-2.5 py-1 text-[10px] font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 rounded-lg hover:underline cursor-pointer border border-blue-100 dark:border-blue-900/40"
                        >
                          Auto-hitung %
                        </button>
                      )}
                      
                      <button
                        type="button"
                        onClick={handleDistributeGender}
                        className="px-2.5 py-1 text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg hover:underline cursor-pointer border border-indigo-100 dark:border-indigo-900/40"
                      >
                        Bagi Rata L/P
                      </button>

                      <button
                        type="button"
                        onClick={handleAddRow}
                        className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 hover:bg-slate-200"
                      >
                        <Plus className="w-3 h-3 text-blue-500" />
                        <span>Tambah</span>
                      </button>
                    </div>
                  </div>

                  {modalLoading ? (
                    <div className="text-center py-16">
                      <div className="inline-block w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-bold mt-2">Memuat data sumber...</p>
                    </div>
                  ) : (
                    <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden max-h-[360px] overflow-y-auto shadow-inner bg-slate-50/20 dark:bg-[#111217]">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-100/50 dark:bg-slate-900/60 text-slate-400 dark:text-slate-500 border-b border-slate-200 dark:border-slate-800 font-bold">
                            <th className="px-3.5 py-3">LABEL / INDIKATOR</th>
                            {editCategory !== 'piramida-penduduk' && <th className="px-3.5 py-3 text-right">PERSEN (%)</th>}
                            <th className="px-3.5 py-3 text-right">LAKI-LAKI</th>
                            <th className="px-3.5 py-3 text-right">PEREMPUAN</th>
                            <th className="px-3.5 py-3 text-center">HAPUS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {editRows.length === 0 ? (
                            <tr>
                              <td colSpan="5" className="px-4 py-10 text-center text-slate-400">Tidak ada baris data. Klik tambah baris untuk memulai.</td>
                            </tr>
                          ) : (
                            editRows.map((row, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/25">
                                <td className="px-3.5 py-2">
                                  <input
                                    type="text"
                                    value={row.label || ''}
                                    onChange={(e) => handleRowChange(idx, 'label', e.target.value)}
                                    placeholder="Contoh: Belum Kawin"
                                    required
                                    className="w-full bg-transparent border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-lg text-xs text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
                                  />
                                </td>
                                {editCategory !== 'piramida-penduduk' && (
                                  <td className="px-3.5 py-2">
                                    <input
                                      type="number"
                                      step="0.1"
                                      value={row.percent ?? ''}
                                      onChange={(e) => handleRowChange(idx, 'percent', e.target.value)}
                                      placeholder="%"
                                      required
                                      className="w-20 ml-auto bg-transparent border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-lg text-xs text-slate-800 dark:text-white text-right focus:outline-none focus:border-blue-500 transition-colors"
                                    />
                                  </td>
                                )}
                                <td className="px-3.5 py-2">
                                  <input
                                    type="number"
                                    value={row.male ?? ''}
                                    onChange={(e) => handleRowChange(idx, 'male', e.target.value)}
                                    placeholder="Jumlah"
                                    className="w-24 ml-auto bg-transparent border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-lg text-xs text-slate-800 dark:text-white text-right focus:outline-none focus:border-blue-500 transition-colors"
                                  />
                                </td>
                                <td className="px-3.5 py-2">
                                  <input
                                    type="number"
                                    value={row.female ?? ''}
                                    onChange={(e) => handleRowChange(idx, 'female', e.target.value)}
                                    placeholder="Jumlah"
                                    className="w-24 ml-auto bg-transparent border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-lg text-xs text-slate-800 dark:text-white text-right focus:outline-none focus:border-blue-500 transition-colors"
                                  />
                                </td>
                                <td className="px-3.5 py-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveRow(idx)}
                                    className="w-8 h-8 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 inline-flex items-center justify-center cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Form Footer Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowEditorModal(false)}
                    className="px-4.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{modalLoading ? 'Menyimpan...' : 'Simpan Data Sumber'}</span>
                  </button>
                </div>
              </div>

              {/* Right Side: Real-Time Live Visual Preview (2 Cols on Desktop) */}
              <div className="lg:col-span-2 bg-slate-50/70 dark:bg-[#1a1b24] border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between min-h-[300px] lg:min-h-0">
                <div className="space-y-4 flex-1 flex flex-col">
                  {/* Preview Title */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200/50 dark:border-slate-800">
                    <span className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5 uppercase tracking-wide">
                      <Sliders className="w-3.5 h-3.5 text-blue-500" />
                      Live Preview Visual
                    </span>
                    
                    <button
                      type="button"
                      onClick={() => setShowEditorModal(false)}
                      className="w-7 h-7 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer hidden lg:flex"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Dynamic Render Preview based on category settings */}
                  <div className="flex-1 flex items-center justify-center py-4">
                    {editRows.length === 0 ? (
                      <div className="text-center text-slate-400 dark:text-slate-500 text-xs">
                        <HelpCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        Silakan tambah baris data untuk melihat preview chart.
                      </div>
                    ) : (
                      <div className="w-full">
                        {CATEGORY_METADATA[editCategory]?.chartType === 'donut' && (
                          <ModalDonutPreview rows={editRows} />
                        )}
                        {CATEGORY_METADATA[editCategory]?.chartType === 'bar' && (
                          <ModalBarPreview rows={editRows} />
                        )}
                        {CATEGORY_METADATA[editCategory]?.chartType === 'pyramid' && (
                          <ModalPyramidPreview rows={editRows} />
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Validation Indicator Box */}
                {editCategory !== 'piramida-penduduk' && (
                  <div className={`mt-4 p-3.5 rounded-xl border text-[11px] font-bold flex items-center gap-2.5 transition-colors ${
                    Math.abs(currentModalPercentSum - 100) < 0.1
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100/60 dark:border-emerald-900/50'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100/60 dark:border-amber-900/50'
                  }`}>
                    {Math.abs(currentModalPercentSum - 100) < 0.1 ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" strokeWidth={3} />
                        <span>Total Persentase: 100% (Valid untuk Chart)</span>
                      </>
                    ) : (
                      <>
                        <Info className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="flex-1">
                          Total: {currentModalPercentSum.toFixed(1)}%. Sesuaikan nilainya atau klik <span onClick={handleAutoPercentSum} className="underline hover:text-amber-850 cursor-pointer">Auto-hitung %</span> agar genap 100%.
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

            </form>
          </div>
        )}

      </div>
    </AdminLayout>
  )
}

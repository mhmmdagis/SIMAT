import { useEffect, useState, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { getCachedRegions } from '../lib/regionsCache'
import { useRegionProfile } from '../hooks/useRegionProfile'
import AdminLayout from '../components/AdminLayout'
import {
  Search,
  Trash2,
  AlertCircle,
  CheckCircle,
  Plus,
  Clock,
  CreditCard,
  Grid,
  List,
  SlidersHorizontal,
  FileText,
  UploadCloud,
  X,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit,
  Users,
  Baby,
  Building,
  Heart,
  Megaphone
} from 'lucide-react'

const SERVICE_ICONS = {
  Users: Users,
  Baby: Baby,
  Building: Building,
  FileText: FileText,
  Heart: Heart,
  Megaphone: Megaphone,
}

// Category helper based on title to match mockup categories without DB migration
function getServiceMeta(title) {
  const t = title.toLowerCase()
  if (t.includes('keluarga') || t.includes('kk') || t.includes('ktp') || t.includes('pindah') || t.includes('wni')) {
    return {
      category: 'Kependudukan',
      color: 'bg-blue-50 text-[#005CAF] dark:bg-blue-950/20 dark:text-blue-400',
      icon: 'Users'
    }
  }
  if (t.includes('lahir') || t.includes('mati') || t.includes('nikah') || t.includes('kematian') || t.includes('kelahiran')) {
    return {
      category: 'Pencatatan Sipil',
      color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/20 dark:text-sky-400',
      icon: 'Baby'
    }
  }
  if (t.includes('usaha') || t.includes('iumk') || t.includes('izin') && !t.includes('ramai')) {
    return {
      category: 'Perizinan',
      color: 'bg-slate-50 text-slate-700 dark:bg-slate-800/40 dark:text-slate-300',
      icon: 'Building'
    }
  }
  if (t.includes('tanah') || t.includes('sertifikat') || t.includes('pbb')) {
    return {
      category: 'Pertanahan',
      color: 'bg-blue-50 text-[#005CAF] dark:bg-blue-950/20 dark:text-blue-400',
      icon: 'FileText'
    }
  }
  if (t.includes('sktm') || t.includes('miskin') || t.includes('bantuan') || t.includes('sejahtera')) {
    return {
      category: 'Kesejahteraan',
      color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400',
      icon: 'Heart'
    }
  }
  return {
    category: 'Umum',
    color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450',
    icon: 'Megaphone'
  }
}

export default function KecamatanServicesPage() {
  const { region } = useRegionProfile()
  const [items, setItems] = useState([])
  const [regions, setRegions] = useState([])
  
  // Layout and filter controls
  const [viewLayout, setViewLayout] = useState('grid') // 'grid' | 'list'
  const [searchParams, setSearchParams] = useSearchParams()
  const keyword = searchParams.get('keyword') || ''
  const setKeyword = (val) => {
    setSearchParams(prev => {
      if (val) prev.set('keyword', val)
      else prev.delete('keyword')
      return prev
    }, { replace: true })
  }
  const [selectedCategory, setSelectedCategory] = useState('')
  const [sortBy, setSortBy] = useState('newest') // 'newest' | 'oldest' | 'az' | 'za'
  const [currentPage, setCurrentPage] = useState(1)
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  
  // Form states
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    duration: '',
    cost: '',
    location: '',
    requirements: [''],
    procedures: [''],
    tips: '',
    form_name: '',
    form_pdf_path: '',
    icon: 'FileText',
    region_id: ''
  })
  
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    duration: '',
    cost: '',
    location: '',
    requirements: [],
    procedures: [],
    tips: '',
    form_name: '',
    form_pdf_path: '',
    icon: 'FileText',
    region_id: ''
  })
  
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState('')
  
  // PDF Upload states
  const [uploadingPdf, setUploadingPdf] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileInputRef = useRef(null)
  const editFileInputRef = useRef(null)

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [servicesResp, regionsResp] = await Promise.all([
        api.get('/kecamatan/services', {
          params: {
            keyword: keyword || undefined,
            per_page: 100
          }
        }),
        getCachedRegions()
      ])
      setItems(servicesResp.data.data.items ?? [])
      setRegions(regionsResp)
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memuat daftar layanan publik.')
    } finally {
      setLoading(false)
    }
  }, [keyword])

  useEffect(() => {
    loadItems()
  }, [loadItems])

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 4000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  // PDF upload handler
  const handlePdfUpload = async (e, mode) => {
    const file = e.target.files[0]
    if (!file) return
    
    setUploadError('')
    setUploadingPdf(true)
    const formData = new FormData()
    formData.append('pdf', file)
    
    try {
      const resp = await api.post('/kecamatan/services/upload-pdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      const path = resp.data.data.path
      if (mode === 'create') {
        setCreateForm(prev => ({
          ...prev,
          form_pdf_path: path,
          form_name: prev.form_name || file.name.replace(/\.[^/.]+$/, '')
        }))
      } else {
        setEditForm(prev => ({
          ...prev,
          form_pdf_path: path,
          form_name: prev.form_name || file.name.replace(/\.[^/.]+$/, '')
        }))
      }
    } catch (err) {
      setUploadError(err?.response?.data?.message ?? 'Gagal mengunggah berkas PDF.')
    } finally {
      setUploadingPdf(false)
    }
  }

  // Create submission
  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    setCreateError('')
    setCreateLoading(true)
    try {
      const payload = {
        ...createForm,
        // Filter empty items
        requirements: createForm.requirements.filter(r => r.trim() !== ''),
        procedures: createForm.procedures.filter(p => p.trim() !== ''),
        region_id: createForm.region_id || region?.id
      }
      
      await api.post('/kecamatan/services', payload)
      setSuccessMessage('Layanan publik baru berhasil ditambahkan.')
      setShowCreateModal(false)
      setCreateForm({
        title: '',
        description: '',
        duration: '',
        cost: '',
        location: '',
        requirements: [''],
        procedures: [''],
        tips: '',
        form_name: '',
        form_pdf_path: '',
        icon: 'FileText',
        region_id: ''
      })
      loadItems()
    } catch (err) {
      setCreateError(err?.response?.data?.message ?? 'Gagal menambahkan layanan.')
    } finally {
      setCreateLoading(false)
    }
  }

  // Edit open & submission
  const openEditModal = (item) => {
    setEditError('')
    setSelectedItem(item)
    setEditForm({
      title: item.title || '',
      description: item.description || '',
      duration: item.duration || '',
      cost: item.cost || '',
      location: item.location || '',
      requirements: Array.isArray(item.requirements) ? [...item.requirements] : [''],
      procedures: Array.isArray(item.procedures) ? [...item.procedures] : [''],
      tips: item.tips || '',
      form_name: item.form_name || '',
      form_pdf_path: item.form_pdf_path || '',
      icon: item.icon || 'FileText',
      region_id: item.region_id || ''
    })
    setShowEditModal(true)
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setEditError('')
    setEditLoading(true)
    try {
      const payload = {
        ...editForm,
        requirements: editForm.requirements.filter(r => r.trim() !== ''),
        procedures: editForm.procedures.filter(p => p.trim() !== '')
      }
      await api.put(`/kecamatan/services/${selectedItem.id}`, payload)
      setSuccessMessage('Layanan publik berhasil diperbarui.')
      setShowEditModal(false)
      loadItems()
    } catch (err) {
      setEditError(err?.response?.data?.message ?? 'Gagal memperbarui layanan.')
    } finally {
      setEditLoading(false)
    }
  }

  // Deletion
  const handleDelete = async (id, title) => {
    const confirmed = window.confirm(`Hapus layanan '${title}'?`)
    if (!confirmed) return
    try {
      await api.delete(`/kecamatan/services/${id}`)
      setSuccessMessage('Layanan publik berhasil dihapus.')
      loadItems()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal menghapus layanan.')
    }
  }

  // PDF Export (Simulated frontend file download)
  const handleExportPDF = () => {
    if (filteredItems.length === 0) return
    let content = `======================================\n`
    content += `DAFTAR LAYANAN PUBLIK KECAMATAN\n`
    content += `======================================\n\n`
    
    filteredItems.forEach((item, idx) => {
      const meta = getServiceMeta(item.title)
      content += `${idx + 1}. ${item.title}\n`
      content += `   Kategori : ${meta.category}\n`
      content += `   Estimasi : ${item.duration}\n`
      content += `   Biaya    : ${item.cost}\n`
      content += `   Alamat   : ${item.location}\n`
      content += `   Deskripsi: ${item.description}\n`
      content += `--------------------------------------\n`
    })

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.setAttribute('download', `Layanan_Publik_${region?.name || 'Kecamatan'}.txt`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Helper to dynamically modify array fields in forms
  const handleArrayChange = (index, value, field, mode) => {
    if (mode === 'create') {
      const arr = [...createForm[field]]
      arr[index] = value
      setCreateForm({ ...createForm, [field]: arr })
    } else {
      const arr = [...editForm[field]]
      arr[index] = value
      setEditForm({ ...editForm, [field]: arr })
    }
  }

  const addArrayItem = (field, mode) => {
    if (mode === 'create') {
      setCreateForm({ ...createForm, [field]: [...createForm[field], ''] })
    } else {
      setEditForm({ ...editForm, [field]: [...editForm[field], ''] })
    }
  }

  const removeArrayItem = (index, field, mode) => {
    if (mode === 'create') {
      const arr = createForm[field].filter((_, i) => i !== index)
      setCreateForm({ ...createForm, [field]: arr.length > 0 ? arr : [''] })
    } else {
      const arr = editForm[field].filter((_, i) => i !== index)
      setEditForm({ ...editForm, [field]: arr.length > 0 ? arr : [''] })
    }
  }

  // Filtering & Sorting Logic
  const filteredItems = items.filter(item => {
    const meta = getServiceMeta(item.title)
    const matchesCategory = selectedCategory === '' || meta.category === selectedCategory
    return matchesCategory
  })

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at)
    if (sortBy === 'oldest') return new Date(a.created_at) - new Date(b.created_at)
    if (sortBy === 'az') return a.title.localeCompare(b.title)
    if (sortBy === 'za') return b.title.localeCompare(a.title)
    return 0
  })

  // Client pagination
  const ITEMS_PER_PAGE = 6
  const totalPages = Math.ceil(sortedItems.length / ITEMS_PER_PAGE) || 1
  
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [sortedItems, totalPages, currentPage])

  const paginatedItems = sortedItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )
  const startIndex = sortedItems.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0
  const endIndex = Math.min(currentPage * ITEMS_PER_PAGE, sortedItems.length)

  return (
    <AdminLayout>
      {/* ── Page Header ── */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight animate-fade-in">
            Manajemen Layanan Publik
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Kelola daftar layanan masyarakat, estimasi waktu, dan biaya administrasi.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 px-4.5 py-2.5 bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all hover:scale-102 self-start md:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Layanan</span>
        </button>
      </div>

      {/* ── Alerts ── */}
      {error && (
        <div className="flex items-center gap-3 p-4 mb-6 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 border border-rose-200 rounded-2xl text-xs">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="font-semibold">{error}</p>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-3 p-4 mb-6 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 rounded-2xl text-xs">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <p className="font-semibold">{successMessage}</p>
        </div>
      )}

      {/* ── Toolbar ── */}
      <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          {/* Toggle Layout (Grid/List) */}
          <div className="flex bg-[#EBF2FC] dark:bg-slate-900 p-1 border border-slate-200/50 dark:border-slate-800 rounded-xl">
            <button
              onClick={() => setViewLayout('grid')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                viewLayout === 'grid'
                  ? 'bg-white dark:bg-slate-800 text-[#005CAF] dark:text-[#54A0FE] shadow-xs'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
              title="Tampilan Grid"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewLayout('list')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                viewLayout === 'list'
                  ? 'bg-white dark:bg-slate-800 text-[#005CAF] dark:text-[#54A0FE] shadow-xs'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
              title="Tampilan List"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Sort selection */}
          <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-4">
            <span className="text-[11px] font-bold text-slate-450 uppercase whitespace-nowrap">Urutkan:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="az">Nama A-Z</option>
              <option value="za">Nama Z-A</option>
            </select>
          </div>
        </div>

        {/* Right side filter actions */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          {/* Category Selector */}
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-xs font-bold text-slate-700 dark:text-slate-300 dark:bg-slate-900 cursor-pointer pr-1"
            >
              <option value="">Filter Kategori</option>
              <option value="Kependudukan">Kependudukan</option>
              <option value="Pencatatan Sipil">Pencatatan Sipil</option>
              <option value="Perizinan">Perizinan</option>
              <option value="Pertanahan">Pertanahan</option>
              <option value="Kesejahteraan">Kesejahteraan</option>
              <option value="Umum">Umum</option>
            </select>
          </div>

          <button
            onClick={handleExportPDF}
            disabled={sortedItems.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 hover:border-slate-300 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl cursor-pointer disabled:opacity-55 transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* ── Loader ── */}
      {loading && (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <span className="font-semibold text-xs animate-pulse">Memuat data layanan publik...</span>
        </div>
      )}

      {/* ── Empty State ── */}
      {!loading && sortedItems.length === 0 && (
        <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">Tidak Ada Layanan Ditemukan</h3>
          <p className="text-xs text-slate-400 mt-1">Belum ada data layanan publik yang sesuai dengan filter saat ini.</p>
        </div>
      )}

      {/* ── GRID LAYOUT ── */}
      {!loading && viewLayout === 'grid' && sortedItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {paginatedItems.map(item => {
            const meta = getServiceMeta(item.title)
            const IconComponent = SERVICE_ICONS[meta.icon] || FileText
            
            return (
              <div
                key={item.id}
                className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${meta.color} shadow-inner`}>
                      <IconComponent className="w-4.5 h-4.5" />
                    </div>
                    <span className="px-2.5 py-0.5 text-[9px] font-extrabold bg-[#EBF2FC] text-[#5E6C84] dark:bg-slate-800 dark:text-slate-400 rounded-full">
                      {meta.category}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight truncate" title={item.title}>
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-450 mt-2 leading-relaxed text-justify line-clamp-3 min-h-[50px]">
                    {item.description}
                  </p>

                  {/* Estimasi & Biaya specs */}
                  <div className="grid grid-cols-2 gap-4 mt-5 mb-5 text-[11px]">
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Estimasi</span>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="font-extrabold text-slate-800 dark:text-slate-300 truncate block" title={item.duration}>{item.duration}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Biaya</span>
                      <div className="flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="font-extrabold text-slate-800 dark:text-slate-300 truncate block" title={item.cost}>{item.cost}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center gap-2.5 pt-3.5 border-t border-slate-100 dark:border-slate-800/40">
                  <button
                    onClick={() => {
                      setSelectedItem(item)
                      setShowDetailModal(true)
                    }}
                    className="flex-1 py-2 px-3 text-[11px] font-bold text-[#005CAF] hover:text-[#004b90] bg-[#E8F1FC] hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:hover:bg-blue-900/30 rounded-xl transition-all cursor-pointer text-center"
                  >
                    Detail
                  </button>
                  
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-650 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer shrink-0"
                    title="Edit Layanan"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── LIST LAYOUT (TABLE) ── */}
      {!loading && viewLayout === 'list' && sortedItems.length > 0 && (
        <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs overflow-hidden hover:shadow-md transition-all duration-300 mb-6">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs font-semibold">
              <thead className="bg-slate-50 dark:bg-slate-900/40 text-slate-450 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3.5 uppercase text-[10px] font-black tracking-wider">Nama Layanan</th>
                  <th className="px-6 py-3.5 uppercase text-[10px] font-black tracking-wider">Kategori</th>
                  <th className="px-6 py-3.5 uppercase text-[10px] font-black tracking-wider">Estimasi Waktu</th>
                  <th className="px-6 py-3.5 uppercase text-[10px] font-black tracking-wider">Biaya</th>
                  <th className="px-6 py-3.5 uppercase text-[10px] font-black tracking-wider">Lokasi Pelayanan</th>
                  <th className="px-6 py-3.5 uppercase text-[10px] font-black tracking-wider text-right pr-8">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/80">
                {paginatedItems.map(item => {
                  const meta = getServiceMeta(item.title)
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                      <td className="px-6 py-4">
                        <span className="text-slate-850 dark:text-slate-100 font-extrabold text-[13px]">{item.title}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${meta.color}`}>
                          {meta.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-700 dark:text-slate-350 text-[12px] font-bold">
                        {item.duration}
                      </td>
                      <td className="px-6 py-4 text-slate-700 dark:text-slate-350 text-[12px] font-bold">
                        {item.cost}
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-[12px] font-medium max-w-[200px] truncate" title={item.location}>
                        {item.location}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2 pr-2 text-slate-400">
                          <button
                            onClick={() => {
                              setSelectedItem(item)
                              setShowDetailModal(true)
                            }}
                            className="hover:text-[#005CAF] hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-all"
                            title="Detail"
                          >
                            Detail
                          </button>
                          <button
                            onClick={() => openEditModal(item)}
                            className="hover:text-[#005CAF] hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-all"
                            title="Edit"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item.id, item.title)}
                            className="hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-all"
                            title="Hapus"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Table/Grid Pagination Footer ── */}
      {!loading && sortedItems.length > 0 && (
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-450 mb-8 select-none">
          <span>
            {sortedItems.length > 0
              ? `Menampilkan ${startIndex}-${endIndex} dari ${sortedItems.length} layanan`
              : 'Menampilkan 0 layanan'}
          </span>
          
          <div className="flex items-center gap-1.5 select-none">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer font-bold"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 flex items-center justify-center text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  currentPage === page
                    ? 'bg-[#005CAF] text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer font-bold"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── CREATE LAYANAN POPUP MODAL ── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setShowCreateModal(false)} />
          <form onSubmit={handleCreateSubmit} className="relative w-full max-w-2xl bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl z-10 overflow-y-auto max-h-[90vh] space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-850 pb-2">Tambah Layanan Baru</h3>
            {createError && <div className="text-xs text-rose-600 font-semibold">{createError}</div>}
            
            <div className="grid gap-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Nama Layanan</label>
                  <input value={createForm.title} onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })} placeholder="Contoh: Kartu Keluarga (KK)" required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Lokasi Pelayanan</label>
                  <input value={createForm.location} onChange={(e) => setCreateForm({ ...createForm, location: e.target.value })} placeholder="Contoh: Loket Pelayanan Kecamatan" required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Estimasi Waktu Proses</label>
                  <input value={createForm.duration} onChange={(e) => setCreateForm({ ...createForm, duration: e.target.value })} placeholder="Contoh: 2-3 Hari Kerja" required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Biaya Layanan</label>
                  <input value={createForm.cost} onChange={(e) => setCreateForm({ ...createForm, cost: e.target.value })} placeholder="Contoh: Gratis atau Rp 50.000" required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-500">Deskripsi Singkat Layanan</label>
                <textarea value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} placeholder="Deskripsi singkat mengenai layanan publik..." rows={3} required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              </div>

              {/* Dynamic Requirements List */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-500 flex justify-between items-center">
                  <span>Persyaratan Dokumen</span>
                  <button type="button" onClick={() => addArrayItem('requirements', 'create')} className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer">+ Tambah Baris</button>
                </label>
                <div className="space-y-2">
                  {createForm.requirements.map((req, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 w-4">{idx + 1}.</span>
                      <input value={req} onChange={(e) => handleArrayChange(idx, e.target.value, 'requirements', 'create')} placeholder="Contoh: Fotokopi KTP Pemohon" required className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                      <button type="button" onClick={() => removeArrayItem(idx, 'requirements', 'create')} className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Procedures List */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-500 flex justify-between items-center">
                  <span>Prosedur & Alur Pengajuan</span>
                  <button type="button" onClick={() => addArrayItem('procedures', 'create')} className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer">+ Tambah Langkah</button>
                </label>
                <div className="space-y-2">
                  {createForm.procedures.map((proc, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 w-4">{idx + 1}.</span>
                      <input value={proc} onChange={(e) => handleArrayChange(idx, e.target.value, 'procedures', 'create')} placeholder="Contoh: Pemohon menyerahkan berkas ke loket" required className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                      <button type="button" onClick={() => removeArrayItem(idx, 'procedures', 'create')} className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-500">Tips / Informasi Tambahan</label>
                <input value={createForm.tips} onChange={(e) => setCreateForm({ ...createForm, tips: e.target.value })} placeholder="Tips untuk mempercepat proses (opsional)" className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              </div>

              {/* PDF Form Upload section */}
              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-850 pt-3 mt-1">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Nama Formulir (.PDF)</label>
                  <input value={createForm.form_name} onChange={(e) => setCreateForm({ ...createForm, form_name: e.target.value })} placeholder="Contoh: Formulir F-1.01 Permohonan KK" className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
                <div className="flex flex-col gap-1.5 justify-end">
                  <input
                    type="file"
                    accept=".pdf"
                    ref={fileInputRef}
                    onChange={(e) => handlePdfUpload(e, 'create')}
                    className="hidden"
                  />
                  {createForm.form_pdf_path ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                      <span className="text-[10px] text-emerald-600 font-bold truncate max-w-[150px]">Formulir Terunggah</span>
                      <button
                        type="button"
                        onClick={() => setCreateForm({ ...createForm, form_pdf_path: '', form_name: '' })}
                        className="text-rose-500 hover:text-rose-700 text-[10px] font-bold cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={uploadingPdf}
                      onClick={() => fileInputRef.current.click()}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 font-bold text-slate-500 cursor-pointer"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span>{uploadingPdf ? 'Mengunggah...' : 'Unggah Formulir (.PDF)'}</span>
                    </button>
                  )}
                  {uploadError && <span className="text-[9px] text-rose-500 font-semibold">{uploadError}</span>}
                </div>
              </div>

              {/* Select Desa */}
              <div className="flex flex-col gap-1.5 border-t border-slate-100 dark:border-slate-850 pt-3">
                <label className="font-bold text-slate-500">Pilih Wilayah Administrasi</label>
                <select value={createForm.region_id} onChange={(e) => setCreateForm({ ...createForm, region_id: e.target.value })} required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold cursor-pointer">
                  <option value="">-- Pilih Wilayah (Kecamatan / Desa) --</option>
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>

            </div>
            
            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer">Batal</button>
              <button type="submit" disabled={createLoading || uploadingPdf} className="px-4 py-2 rounded-xl bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50">{createLoading ? 'Menyimpan...' : 'Simpan Layanan'}</button>
            </div>
          </form>
        </div>
      )}

      {/* ── EDIT LAYANAN POPUP MODAL ── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setShowEditModal(false)} />
          <form onSubmit={handleEditSubmit} className="relative w-full max-w-2xl bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl z-10 overflow-y-auto max-h-[90vh] space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-850 pb-2">Edit Detail Layanan</h3>
            {editError && <div className="text-xs text-rose-600 font-semibold">{editError}</div>}
            
            <div className="grid gap-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Nama Layanan</label>
                  <input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} placeholder="Nama Layanan" required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Lokasi Pelayanan</label>
                  <input value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} placeholder="Lokasi Pelayanan" required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Estimasi Waktu Proses</label>
                  <input value={editForm.duration} onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })} placeholder="Estimasi Waktu" required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Biaya Layanan</label>
                  <input value={editForm.cost} onChange={(e) => setEditForm({ ...editForm, cost: e.target.value })} placeholder="Biaya Layanan" required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-500">Deskripsi Singkat Layanan</label>
                <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} placeholder="Deskripsi layanan..." rows={3} required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              </div>

              {/* Dynamic Requirements List */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-500 flex justify-between items-center">
                  <span>Persyaratan Dokumen</span>
                  <button type="button" onClick={() => addArrayItem('requirements', 'edit')} className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer">+ Tambah Baris</button>
                </label>
                <div className="space-y-2">
                  {editForm.requirements.map((req, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 w-4">{idx + 1}.</span>
                      <input value={req} onChange={(e) => handleArrayChange(idx, e.target.value, 'requirements', 'edit')} placeholder="Persyaratan" required className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                      <button type="button" onClick={() => removeArrayItem(idx, 'requirements', 'edit')} className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Procedures List */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-500 flex justify-between items-center">
                  <span>Prosedur & Alur Pengajuan</span>
                  <button type="button" onClick={() => addArrayItem('procedures', 'edit')} className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer">+ Tambah Langkah</button>
                </label>
                <div className="space-y-2">
                  {editForm.procedures.map((proc, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 w-4">{idx + 1}.</span>
                      <input value={proc} onChange={(e) => handleArrayChange(idx, e.target.value, 'procedures', 'edit')} placeholder="Langkah Alur" required className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                      <button type="button" onClick={() => removeArrayItem(idx, 'procedures', 'edit')} className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-500">Tips / Informasi Tambahan</label>
                <input value={editForm.tips} onChange={(e) => setEditForm({ ...editForm, tips: e.target.value })} placeholder="Tips" className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              </div>

              {/* PDF Form Upload section */}
              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-850 pt-3 mt-1">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-500">Nama Formulir (.PDF)</label>
                  <input value={editForm.form_name} onChange={(e) => setEditForm({ ...editForm, form_name: e.target.value })} placeholder="Contoh: Formulir F-1.01 Permohonan KK" className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                </div>
                <div className="flex flex-col gap-1.5 justify-end">
                  <input
                    type="file"
                    accept=".pdf"
                    ref={editFileInputRef}
                    onChange={(e) => handlePdfUpload(e, 'edit')}
                    className="hidden"
                  />
                  {editForm.form_pdf_path ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                      <span className="text-[10px] text-emerald-600 font-bold truncate max-w-[150px]">Formulir Terunggah</span>
                      <button
                        type="button"
                        onClick={() => setEditForm({ ...editForm, form_pdf_path: '', form_name: '' })}
                        className="text-rose-500 hover:text-rose-700 text-[10px] font-bold cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={uploadingPdf}
                      onClick={() => editFileInputRef.current.click()}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 font-bold text-slate-500 cursor-pointer"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span>{uploadingPdf ? 'Mengunggah...' : 'Unggah Formulir (.PDF)'}</span>
                    </button>
                  )}
                  {uploadError && <span className="text-[9px] text-rose-500 font-semibold">{uploadError}</span>}
                </div>
              </div>

              {/* Select Desa */}
              <div className="flex flex-col gap-1.5 border-t border-slate-100 dark:border-slate-850 pt-3">
                <label className="font-bold text-slate-500">Pilih Wilayah Administrasi</label>
                <select value={editForm.region_id} onChange={(e) => setEditForm({ ...editForm, region_id: e.target.value })} required className="px-3 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold cursor-pointer">
                  <option value="">-- Pilih Wilayah --</option>
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>

            </div>
            
            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer">Batal</button>
              <button type="submit" disabled={editLoading || uploadingPdf} className="px-4 py-2 rounded-xl bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50">{editLoading ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
            </div>
          </form>
        </div>
      )}

      {/* ── DETAIL LAYANAN POPUP MODAL ── */}
      {showDetailModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setShowDetailModal(false)} />
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl z-10 overflow-y-auto max-h-[85vh] space-y-6">
            
            {/* Header info */}
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-850 pb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${getServiceMeta(selectedItem.title).color} shadow-inner`}>
                  {(() => {
                    const IconComponent = SERVICE_ICONS[getServiceMeta(selectedItem.title).icon] || FileText
                    return <IconComponent className="w-5 h-5" />
                  })()}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-850 dark:text-white leading-tight">{selectedItem.title}</h3>
                  <span className="text-[10px] text-slate-400 font-bold block mt-0.5">{getServiceMeta(selectedItem.title).category}</span>
                </div>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Description */}
            <div className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed text-justify">
              <span className="font-extrabold text-slate-800 dark:text-white block mb-1">Deskripsi Layanan</span>
              <p className="font-medium">{selectedItem.description}</p>
            </div>

            {/* Core specs cards */}
            <div className="grid grid-cols-3 gap-3.5 text-xs text-slate-700 dark:text-slate-350">
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-3 flex items-center gap-2.5">
                <Clock className="w-4.5 h-4.5 text-[#005CAF] shrink-0" />
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Estimasi</span>
                  <span className="font-extrabold truncate block max-w-[120px]">{selectedItem.duration}</span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-3 flex items-center gap-2.5">
                <CreditCard className="w-4.5 h-4.5 text-[#005CAF] shrink-0" />
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Biaya</span>
                  <span className="font-extrabold truncate block max-w-[120px]">{selectedItem.cost}</span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-3 flex items-center gap-2.5">
                <MapPin className="w-4.5 h-4.5 text-[#005CAF] shrink-0" />
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Lokasi</span>
                  <span className="font-extrabold truncate block max-w-[120px]" title={selectedItem.location}>{selectedItem.location}</span>
                </div>
              </div>
            </div>

            {/* Split grid for requirements & procedures */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-100 dark:border-slate-850 text-xs">
              
              {/* Requirements list */}
              <div className="space-y-2.5">
                <h4 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-wider text-[10px]">Persyaratan Dokumen</h4>
                <div className="bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/80 rounded-2xl p-4.5 space-y-3.5">
                  {Array.isArray(selectedItem.requirements) && selectedItem.requirements.map((req, idx) => (
                    <div key={idx} className="flex gap-2.5 items-start">
                      <span className="text-[#005CAF] dark:text-[#54A0FE] font-black shrink-0">✓</span>
                      <span className="text-slate-650 dark:text-slate-350 font-medium leading-normal">{req}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Procedures step tracker */}
              <div className="space-y-2.5">
                <h4 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-wider text-[10px]">Prosedur Pengajuan</h4>
                <div className="space-y-4 pl-3.5 border-l border-slate-200 dark:border-slate-800">
                  {Array.isArray(selectedItem.procedures) && selectedItem.procedures.map((proc, idx) => (
                    <div key={idx} className="relative pb-1 last:pb-0">
                      <div className="absolute -left-[23.5px] top-0 w-4 h-4 rounded-full bg-[#005CAF] text-white text-[9px] font-bold flex items-center justify-center">
                        {idx + 1}
                      </div>
                      <div className="pl-3.5 text-slate-650 dark:text-slate-350 font-medium leading-relaxed">
                        {proc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Extra tips warning banner */}
            {selectedItem.tips && (
              <div className="bg-blue-50/55 dark:bg-blue-950/10 border border-blue-100 dark:border-blue-900/60 rounded-2xl p-4 flex gap-3 text-xs">
                <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-blue-900 dark:text-blue-400 block">Informasi Penting / Tips</span>
                  <span className="text-blue-750 dark:text-blue-300 font-medium mt-0.5 leading-relaxed block">{selectedItem.tips}</span>
                </div>
              </div>
            )}

            {/* PDF Form download link */}
            {selectedItem.form_name && (
              <div className="border-t border-slate-100 dark:border-slate-850 pt-5 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-slate-400" />
                  <div>
                    <h5 className="font-bold text-slate-700 dark:text-slate-350">{selectedItem.form_name}</h5>
                    <span className="text-[10px] text-slate-400 font-medium block">Formulir aplikasi (.PDF)</span>
                  </div>
                </div>
                {selectedItem.form_pdf_path ? (
                  <a
                    href={selectedItem.form_pdf_path}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#005CAF] hover:bg-[#004b90] text-white font-bold rounded-xl shadow-xs text-center cursor-pointer transition-colors"
                  >
                    Unduh
                  </a>
                ) : (
                  <span className="text-[10px] text-slate-450 font-bold">PDF tidak tersedia</span>
                )}
              </div>
            )}

          </div>
        </div>
      )}

    </AdminLayout>
  )
}

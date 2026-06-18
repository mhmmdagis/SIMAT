import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { getCachedRegions } from '../lib/regionsCache'
import { useRegionProfile } from '../hooks/useRegionProfile'
import AdminLayout from '../components/AdminLayout'
import { Search, Trash2, Globe, AlertCircle, CheckCircle, Download, Plus, Building, Users } from 'lucide-react'

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'
}

const INFRASTRUCTURE_CATEGORIES = [
  'Kesehatan',
  'Pendidikan',
  'Hotel',
  'Wisata Kuliner',
  'Tempat Hiburan',
  'Olahraga',
  'Lainnya'
]

export default function KecamatanInfrastructuresPage() {
  const { region } = useRegionProfile()
  const [items, setItems] = useState([])
  const [regions, setRegions] = useState([])
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', category: '', condition: 'Good', address: '', latitude: '', longitude: '', thumbnail: '', description: '', region_id: '' })
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const keyword = searchParams.get('keyword') || ''
  const setKeyword = (val) => {
    setSearchParams(prev => {
      if (val) prev.set('keyword', val)
      else prev.delete('keyword')
      return prev
    }, { replace: true })
  }
  const [regionId, setRegionId] = useState('')
  const [category, setCategory] = useState('')
  const [condition, setCondition] = useState('')
  const [conditionsStats, setConditionsStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Quick Action Modal states for Create
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createForm, setCreateForm] = useState({
    name: '',
    category: '',
    condition: 'Good',
    address: '',
    latitude: '',
    longitude: '',
    thumbnail: '',
    description: '',
    region_id: ''
  })
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [itemsResp, regionsResp, conditionsResp] = await Promise.all([
        api.get('/kecamatan/infrastructures', {
          params: {
            keyword: keyword || undefined,
            region_id: regionId || undefined,
            per_page: 50,
            sort_by: 'created_at',
            sort_order: 'desc',
          },
        }),
        getCachedRegions(),
        api.get('/kecamatan/rekap/infrastructure-conditions'),
      ])

      setItems(itemsResp.data.data.items ?? [])
      setRegions(regionsResp)
      setConditionsStats(conditionsResp.data.data)
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memuat daftar infrastruktur.')
    } finally {
      setLoading(false)
    }
  }, [keyword, regionId])

  useEffect(() => {
    loadItems()
  }, [loadItems])

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 4000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(`Hapus infrastruktur '${name}'?`)
    if (!confirmed) return

    try {
      await api.delete(`/kecamatan/infrastructures/${id}`)
      setSuccessMessage('Infrastruktur desa berhasil dihapus.')
      loadItems()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal menghapus infrastruktur.')
    }
  }

  const openEditModal = async (id) => {
    setEditError('')
    setEditLoading(true)
    try {
      const resp = await api.get(`/kecamatan/infrastructures/${id}`)
      const data = resp.data.data ?? {}
      setEditingId(id)
      setEditForm({
        name: data.name || '',
        category: data.category || '',
        condition: data.condition || 'Good',
        address: data.address || '',
        latitude: data.latitude || '',
        longitude: data.longitude || '',
        thumbnail: data.thumbnail || '',
        description: data.description || '',
        region_id: data.region?.id || '',
      })
      setShowEditModal(true)
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memuat detail infrastruktur.')
    } finally {
      setEditLoading(false)
    }
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setEditError('')
    setEditLoading(true)
    try {
      await api.put(`/kecamatan/infrastructures/${editingId}`, editForm)
      setSuccessMessage('Infrastruktur desa berhasil diperbarui.')
      setShowEditModal(false)
      setEditingId(null)
      loadItems()
    } catch (err) {
      setEditError(err?.response?.data?.message ?? 'Gagal memperbarui infrastruktur.')
    } finally {
      setEditLoading(false)
    }
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    setCreateError('')
    setCreateLoading(true)
    try {
      // Mock slug will be handled by backend, send region_id fallback to main if empty
      const payload = {
        ...createForm,
        region_id: createForm.region_id || region?.id
      }
      await api.post('/kecamatan/infrastructures', payload)
      setSuccessMessage('Infrastruktur baru berhasil ditambahkan.')
      setShowCreateModal(false)
      setCreateForm({ name: '', category: '', condition: 'Good', address: '', latitude: '', longitude: '', thumbnail: '', description: '', region_id: '' })
      loadItems()
    } catch (err) {
      setCreateError(err?.response?.data?.message ?? 'Gagal menambahkan infrastruktur.')
    } finally {
      setCreateLoading(false)
    }
  }

  const handleExportCSV = () => {
    if (filteredItems.length === 0) return
    const headers = ['Nama Infrastruktur', 'Desa/Wilayah', 'Kategori', 'Alamat', 'Deskripsi']
    const rows = filteredItems.map(item => [
      item.name,
      item.region?.name || 'Tidak diketahui',
      item.category,
      item.address || '-',
      item.description || '-'
    ])
    const csvContent = [headers.join(','), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.setAttribute('download', `Daftar_Infrastruktur_${region?.name || 'Kecamatan'}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Client-side pagination & filter matching mockup
  const filteredItems = items.filter(item => {
    const matchesCategory = category === '' || item.category === category
    const matchesCondition = condition === '' || item.condition === condition
    return matchesCategory && matchesCondition
  })

  const ITEMS_PER_PAGE = 4
  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE) || 1
  
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [filteredItems, totalPages, currentPage])

  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )
  const startIndex = filteredItems.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0
  const endIndex = Math.min(currentPage * ITEMS_PER_PAGE, filteredItems.length)

  // Map mock conditions based on database value
  const getItemCondition = (condVal) => {
    if (condVal === 'Poor') return { label: 'Poor', color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/20' }
    if (condVal === 'Fair') return { label: 'Fair', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' }
    return { label: 'Good', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' }
  }

  const getItemStatus = (condVal) => {
    if (condVal === 'Poor') return { label: 'Rusak Berat', color: 'text-rose-700 bg-rose-50 border border-rose-100' }
    if (condVal === 'Fair') return { label: 'Maintenance', color: 'text-amber-700 bg-amber-50 border border-amber-100' }
    return { label: 'Aktif', color: 'text-emerald-700 bg-emerald-50 border border-emerald-100' }
  }

  const getCategoryIcon = (categoryName) => {
    // Return mock tiny visual block representation
    return (
      <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/20 flex items-center justify-center text-blue-600 shrink-0">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <path d="M9 3v18" />
        </svg>
      </div>
    )
  }

  return (
    <AdminLayout>
      
      {/* ── Page Header ── */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Sarana & Prasarana
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manajemen aset dan infrastruktur publik tingkat kecamatan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={filteredItems.length === 0}
            className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-350 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export Data</span>
          </button>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all hover:scale-102"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Aset</span>
          </button>
        </div>
      </div>

      {/* ── Notification Feedback Alert ── */}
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

      {/* ── Metric Cards Row (4 cards) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        {/* Card 1: Total Infrastruktur */}
        <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between w-full">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/20 flex items-center justify-center text-blue-600">
              <Building className="w-4 h-4" />
            </div>
            {conditionsStats?.is_mock && <span className="text-[10px] font-bold text-yellow-500 dark:text-yellow-400 font-mono">Mock Data</span>}
          </div>
          <div className="mt-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Total Infrastruktur</span>
            <span className="text-2xl font-black text-slate-800 dark:text-white mt-1 block">{conditionsStats?.total ?? 0}</span>
          </div>
        </div>

        {/* Card 2: Kondisi Baik */}
        <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between w-full">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-600">
              <CheckCircle className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-emerald-500 font-mono">
              {conditionsStats?.total ? Math.round((conditionsStats.Good / conditionsStats.total) * 100) : 0}%
            </span>
          </div>
          <div className="mt-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Kondisi Baik</span>
            <span className="text-2xl font-black text-slate-800 dark:text-white mt-1 block">{conditionsStats?.Good ?? 0}</span>
          </div>
        </div>

        {/* Card 3: Kondisi Buruk */}
        <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between w-full">
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/20 flex items-center justify-center text-rose-600">
              <AlertCircle className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-rose-500 font-mono">
              {conditionsStats?.total ? Math.round((conditionsStats.Poor / conditionsStats.total) * 100) : 0}%
            </span>
          </div>
          <div className="mt-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Kondisi Buruk</span>
            <span className="text-2xl font-black text-slate-800 dark:text-white mt-1 block">{conditionsStats?.Poor ?? 0}</span>
          </div>
        </div>

        {/* Card 4: Proyek Berjalan */}
        <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[110px]">
          <div className="flex items-center justify-between w-full">
            <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950/20 flex items-center justify-center text-violet-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Proyek Berjalan</span>
            <span className="text-2xl font-black text-slate-800 dark:text-white mt-1 block">15</span>
          </div>
        </div>

      </div>

      {/* ── Search and Filter Controls Panel ── */}
      <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs mb-6 flex flex-col sm:flex-row items-center gap-4">
        {/* Search */}
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Cari berdasarkan nama atau kode aset..."
            className="bg-transparent border-none outline-none text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 w-full"
          />
        </div>

        {/* Filter Desa */}
        <div className="flex flex-col gap-1 w-full sm:w-auto min-w-[140px]">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Pilih Desa</span>
          <select
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
          >
            <option value="">Semua Desa</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>

        {/* Filter Kategori */}
        <div className="flex flex-col gap-1 w-full sm:w-auto min-w-[140px]">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Kategori</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
          >
            <option value="">Semua Kategori</option>
            {INFRASTRUCTURE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Filter Kondisi */}
        <div className="flex flex-col gap-1 w-full sm:w-auto min-w-[140px]">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Kondisi</span>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
          >
            <option value="">Semua Kondisi</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Poor">Poor</option>
          </select>
        </div>
      </div>

      {/* ── Table Panel ── */}
      <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden hover:shadow-md transition-all duration-300 mb-6">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs font-semibold">
            <thead className="bg-slate-50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Nama Infrastruktur</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Desa</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Kategori</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Kondisi</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Tanggal Update</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Status</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black text-right pr-8">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/80">
              {loading ? (
                <tr>
                  <td className="px-6 py-12 text-center text-slate-400 font-normal" colSpan="7">Memuat infrastruktur...</td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td className="px-6 py-12 text-center text-slate-400 font-normal" colSpan="7">Belum ada sarana desa terdaftar.</td>
                </tr>
              ) : (
                paginatedItems.map((item) => {
                  const cond = getItemCondition(item.condition || 'Good')
                  const stat = getItemStatus(item.condition || 'Good')
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                      {/* Name & ID */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {getCategoryIcon(item.category)}
                          <div>
                            <div className="text-slate-850 dark:text-slate-100 font-bold text-[13px]">{item.name}</div>
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-medium">
                              ID: INF-{new Date(item.created_at).getFullYear()}-{String(item.id).padStart(3, '0')}
                            </div>
                          </div>
                        </div>
                      </td>
                      {/* Desa */}
                      <td className="px-6 py-4 text-slate-700 dark:text-slate-300 font-bold text-[13px]">
                        {item.region?.name ?? 'Tidak diketahui'}
                      </td>
                      {/* Kategori */}
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 text-[10px] font-bold rounded-full">
                          {item.category}
                        </span>
                      </td>
                      {/* Kondisi */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${
                            cond.label === 'Good' ? 'bg-emerald-500' : cond.label === 'Fair' ? 'bg-amber-500' : 'bg-rose-500'
                          }`} />
                          <span className="text-slate-700 dark:text-slate-300 text-[12px] font-bold">{cond.label}</span>
                        </div>
                      </td>
                      {/* Tanggal Update */}
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-450 font-medium text-[12px]">
                        {formatDate(item.created_at || item.updated_at)}
                      </td>
                      {/* Status */}
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-lg ${
                          stat.label === 'Aktif'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                            : stat.label === 'Maintenance'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                            : 'bg-rose-50 text-rose-750 dark:bg-rose-950/20 dark:text-rose-400'
                        }`}>
                          {stat.label}
                        </span>
                      </td>
                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 justify-end pr-2 text-slate-400">
                          <button
                            type="button"
                            onClick={() => openEditModal(item.id)}
                            className="hover:text-[#005CAF] hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-all"
                            title="Edit"
                          >
                            Edit
                          </button>
                          <Link
                            to={`/infrastructures/${item.id}`}
                            className="hover:text-[#005CAF] hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-all"
                            title="Lihat"
                          >
                            Lihat
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id, item.name)}
                            className="hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-all"
                            title="Hapus"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer info */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-bold text-slate-400">
          <span>
            {filteredItems.length > 0
              ? `Menampilkan ${startIndex} - ${endIndex} dari ${filteredItems.length} aset`
              : 'Menampilkan 0 aset'}
          </span>
          
          {/* Pagination Controls */}
          <div className="flex items-center gap-1.5 select-none">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer font-bold"
            >
              Prev
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  currentPage === page
                    ? 'bg-[#005CAF] text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer font-bold"
            >
              Next
            </button>
          </div>
        </div>
      </div>



      {/* ── CREATE INFRASTRUCTURE POPUP MODAL ── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setShowCreateModal(false)} />
          <form onSubmit={handleCreateSubmit} className="relative w-full max-w-lg bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl z-10 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Tambah Aset Baru</h3>
            {createError && <div className="text-xs text-rose-600 font-semibold">{createError}</div>}
            <div className="grid gap-3.5">
              <input value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} placeholder="Nama Aset / Sarana" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              <div className="grid grid-cols-2 gap-3">
                <select value={createForm.category} onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })} required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold">
                  <option value="">-- Pilih Kategori --</option>
                  {INFRASTRUCTURE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <select value={createForm.condition} onChange={(e) => setCreateForm({ ...createForm, condition: e.target.value })} required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold">
                  <option value="Good">Kondisi: Baik (Aktif)</option>
                  <option value="Fair">Kondisi: Rusak Ringan (Maintenance)</option>
                  <option value="Poor">Kondisi: Rusak Berat (Non-Aktif)</option>
                </select>
              </div>
              <input value={createForm.address} onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })} placeholder="Alamat Lokasi" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              <div className="grid grid-cols-2 gap-3">
                <input value={createForm.latitude} onChange={(e) => setCreateForm({ ...createForm, latitude: e.target.value })} placeholder="Latitude (contoh: -7.3250)" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                <input value={createForm.longitude} onChange={(e) => setCreateForm({ ...createForm, longitude: e.target.value })} placeholder="Longitude (contoh: 110.130)" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              </div>
              <input value={createForm.thumbnail} onChange={(e) => setCreateForm({ ...createForm, thumbnail: e.target.value })} placeholder="URL Gambar / Foto" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              <textarea value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} placeholder="Keterangan singkat / deskripsi sarana..." rows={4} required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              <select value={createForm.region_id} onChange={(e) => setCreateForm({ ...createForm, region_id: e.target.value })} className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold">
                <option value="">-- Pilih Wilayah Desa (opsional) --</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer">Batal</button>
              <button type="submit" disabled={createLoading} className="px-4 py-2 rounded-xl bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50">{createLoading ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </form>
        </div>
      )}

      {/* ── EDIT INFRASTRUCTURE POPUP MODAL ── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setShowEditModal(false)} />
          <form onSubmit={handleEditSubmit} className="relative w-full max-w-lg bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl z-10 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Edit Detail Aset</h3>
            {editError && <div className="text-xs text-rose-600 font-semibold">{editError}</div>}
            <div className="grid gap-3.5">
              <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} placeholder="Nama Aset / Sarana" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              <div className="grid grid-cols-2 gap-3">
                <select value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold">
                  <option value="">-- Pilih Kategori --</option>
                  {INFRASTRUCTURE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <select value={editForm.condition} onChange={(e) => setEditForm({ ...editForm, condition: e.target.value })} required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold">
                  <option value="Good">Kondisi: Baik (Aktif)</option>
                  <option value="Fair">Kondisi: Rusak Ringan (Maintenance)</option>
                  <option value="Poor">Kondisi: Rusak Berat (Non-Aktif)</option>
                </select>
              </div>
              <input value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} placeholder="Alamat Lokasi" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              <div className="grid grid-cols-2 gap-3">
                <input value={editForm.latitude} onChange={(e) => setEditForm({ ...editForm, latitude: e.target.value })} placeholder="Latitude" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
                <input value={editForm.longitude} onChange={(e) => setEditForm({ ...editForm, longitude: e.target.value })} placeholder="Longitude" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              </div>
              <input value={editForm.thumbnail} onChange={(e) => setEditForm({ ...editForm, thumbnail: e.target.value })} placeholder="URL Gambar / Foto" required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} placeholder="Deskripsi" rows={4} required className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold" />
              <select value={editForm.region_id} onChange={(e) => setEditForm({ ...editForm, region_id: e.target.value })} className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold">
                <option value="">-- Pilih Wilayah Desa (opsional) --</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer">Batal</button>
              <button type="submit" disabled={editLoading} className="px-4 py-2 rounded-xl bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50">{editLoading ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
            </div>
          </form>
        </div>
      )}

    </AdminLayout>
  )
}

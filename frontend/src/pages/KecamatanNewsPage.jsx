import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { getCachedRegions } from '../lib/regionsCache'
import { useRegionProfile } from '../hooks/useRegionProfile'
import AdminLayout from '../components/AdminLayout'
import {
  Search,
  Trash2,
  Globe,
  AlertCircle,
  CheckCircle,
  Eye,
  Plus,
  Calendar,
  MapPin,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  FileText
} from 'lucide-react'

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'
}

function formatDateTime(value) {
  if (!value) return '-'
  return new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Convert date for datetime-local input (YYYY-MM-DDTHH:mm)
function toDatetimeLocal(dateString) {
  if (!dateString) return ''
  const d = new Date(dateString)
  if (isNaN(d.getTime())) return ''
  
  const pad = (num) => String(num).padStart(2, '0')
  const year = d.getFullYear()
  const month = pad(d.getMonth() + 1)
  const day = pad(d.getDate())
  const hours = pad(d.getHours())
  const minutes = pad(d.getMinutes())
  
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

// Format API payload date (YYYY-MM-DD HH:mm:ss)
function toApiDatetime(localDatetime) {
  if (!localDatetime) return null
  const d = new Date(localDatetime)
  if (isNaN(d.getTime())) return null

  const pad = (num) => String(num).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`
}

const NEWS_CATEGORIES = [
  'Pengumuman',
  'Event',
  'Informasi',
  'Laporan',
  'Kegiatan',
  'Pendidikan',
  'Kesehatan',
  'Lingkungan',
  'Ekonomi',
  'Lainnya',
]

const AGENDA_CATEGORIES = [
  'Rapat',
  'Event',
  'Penyuluhan',
  'Upacara',
  'Lainnya',
]

const STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'publish', label: 'Publish' },
]

export default function KecamatanNewsPage() {
  const { region } = useRegionProfile()
  const [activeTab, setActiveTab] = useState('news') // 'news' | 'agenda'

  // General lists
  const [newsItems, setNewsItems] = useState([])
  const [agendaItems, setAgendaItems] = useState([])
  const [regions, setRegions] = useState([])
  const [newsStats, setNewsStats] = useState(null)
  
  // Highlighted news item for SEO preview
  const [selectedNewsPreview, setSelectedNewsPreview] = useState(null)

  // Filters state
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
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // UI status
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Modals state
  const [showNewsModal, setShowNewsModal] = useState(false)
  const [showAgendaModal, setShowAgendaModal] = useState(false)
  const [editingNewsId, setEditingNewsId] = useState(null)
  const [editingAgendaId, setEditingAgendaId] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)

  // Modals Forms
  const [newsForm, setNewsForm] = useState({
    title: '',
    category: '',
    content: '',
    thumbnail: '',
    published_at: '',
    region_id: '',
    status: 'draft'
  })
  
  const [agendaForm, setAgendaForm] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    thumbnail: '',
    start_date: '',
    end_date: '',
    region_id: '',
    status: 'draft',
    published_at: ''
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [newsResp, agendaResp, regionsResp] = await Promise.all([
        api.get('/kecamatan/news', {
          params: {
            keyword: keyword || undefined,
            region_id: regionId || undefined,
            per_page: 30,
            sort_by: 'created_at',
            sort_order: 'desc',
          },
        }),
        api.get('/kecamatan/agenda', {
          params: {
            keyword: keyword || undefined,
            region_id: regionId || undefined,
            per_page: 30,
            sort_by: 'start_date',
            sort_order: 'desc',
          },
        }),
        getCachedRegions(),
      ])

      const newsList = newsResp.data.data.items ?? []
      const agendaList = agendaResp.data.data.items ?? []

      // Apply local filters since API parameters might not cover category/status
      const filteredNews = newsList.filter(item => {
        if (categoryFilter && item.category !== categoryFilter) return false
        if (statusFilter && item.status !== statusFilter) return false
        return true
      })

      const filteredAgenda = agendaList.filter(item => {
        if (categoryFilter && item.category !== categoryFilter) return false
        if (statusFilter && item.status !== statusFilter) return false
        return true
      })

      setNewsItems(filteredNews)
      setAgendaItems(filteredAgenda)
      setRegions(regionsResp)

      // Auto-set the first news item as the preview choice if none selected
      if (filteredNews.length > 0) {
        setSelectedNewsPreview(filteredNews[0])
      } else {
        setSelectedNewsPreview(null)
      }

      // Fetch news statistics
      try {
        const statsResp = await api.get('/kecamatan/news/stats', {
          params: { region_id: regionId || undefined }
        })
        setNewsStats(statsResp.data.data ?? null)
      } catch {
        setNewsStats(null)
      }

    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memuat data berita dan agenda.')
    } finally {
      setLoading(false)
    }
  }, [keyword, regionId, categoryFilter, statusFilter])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 4000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  // --- CRUD News ---
  const handleOpenCreateNews = () => {
    setError('')
    setEditingNewsId(null)
    setNewsForm({
      title: '',
      category: '',
      content: '',
      thumbnail: '',
      published_at: '',
      region_id: '',
      status: 'draft'
    })
    setShowNewsModal(true)
  }

  const handleOpenEditNews = async (id) => {
    setError('')
    setLoading(true)
    try {
      const resp = await api.get(`/kecamatan/news/${id}`)
      const data = resp.data.data ?? {}
      setEditingNewsId(id)
      setNewsForm({
        title: data.title || '',
        category: data.category || '',
        content: data.content || '',
        thumbnail: data.thumbnail || '',
        published_at: toDatetimeLocal(data.published_at),
        region_id: data.region?.id || '',
        status: data.status || 'draft',
      })
      setShowNewsModal(true)
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memuat detail berita.')
    } finally {
      setLoading(false)
    }
  }

  const handleNewsSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    // Format dates back for the Laravel backend (Y-m-d H:i:s)
    const payload = {
      ...newsForm,
      published_at: toApiDatetime(newsForm.published_at)
    }

    try {
      if (editingNewsId) {
        await api.put(`/kecamatan/news/${editingNewsId}`, payload)
        setSuccessMessage('Berita berhasil diperbarui.')
      } else {
        await api.post('/kecamatan/news', payload)
        setSuccessMessage('Berita berhasil ditambahkan.')
      }
      setShowNewsModal(false)
      loadData()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal menyimpan berita.')
    } finally {
      setLoading(false)
    }
  }

  const handleNewsDelete = async (id, title) => {
    const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus berita '${title}'?`)
    if (!confirmed) return
    try {
      await api.delete(`/kecamatan/news/${id}`)
      setSuccessMessage('Berita berhasil dihapus.')
      loadData()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal menghapus berita.')
    }
  }

  // --- CRUD Agenda ---
  const handleOpenCreateAgenda = () => {
    setError('')
    setEditingAgendaId(null)
    setAgendaForm({
      title: '',
      description: '',
      category: '',
      location: '',
      thumbnail: '',
      start_date: '',
      end_date: '',
      region_id: '',
      status: 'draft',
      published_at: ''
    })
    setShowAgendaModal(true)
  }

  const handleOpenEditAgenda = async (id) => {
    setError('')
    setLoading(true)
    try {
      const resp = await api.get(`/kecamatan/agenda/${id}`)
      const data = resp.data.data ?? {}
      setEditingAgendaId(id)
      setAgendaForm({
        title: data.title || '',
        description: data.description || '',
        category: data.category || '',
        location: data.location || '',
        thumbnail: data.thumbnail || '',
        start_date: toDatetimeLocal(data.start_date),
        end_date: toDatetimeLocal(data.end_date),
        region_id: data.region_id || '',
        status: data.status || 'draft',
        published_at: toDatetimeLocal(data.published_at),
      })
      setShowAgendaModal(true)
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memuat detail agenda.')
    } finally {
      setLoading(false)
    }
  }

  const handleAgendaSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const payload = {
      ...agendaForm,
      start_date: toApiDatetime(agendaForm.start_date),
      end_date: toApiDatetime(agendaForm.end_date),
      published_at: toApiDatetime(agendaForm.published_at)
    }

    try {
      if (editingAgendaId) {
        await api.put(`/kecamatan/agenda/${editingAgendaId}`, payload)
        setSuccessMessage('Agenda berhasil diperbarui.')
      } else {
        await api.post('/kecamatan/agenda', payload)
        setSuccessMessage('Agenda berhasil ditambahkan.')
      }
      setShowAgendaModal(false)
      loadData()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal menyimpan agenda.')
    } finally {
      setLoading(false)
    }
  }

  const handleAgendaDelete = async (id, title) => {
    const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus agenda '${title}'?`)
    if (!confirmed) return
    try {
      await api.delete(`/kecamatan/agenda/${id}`)
      setSuccessMessage('Agenda berhasil dihapus.')
      loadData()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal menghapus agenda.')
    }
  }

  // --- Shared Image Upload ---
  const handleImageSelect = async (e, type) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('image', file)
      const response = await api.post('/kecamatan/news/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const path = response.data.data.path
      
      if (type === 'news') {
        setNewsForm(prev => ({ ...prev, thumbnail: path }))
      } else {
        setAgendaForm(prev => ({ ...prev, thumbnail: path }))
      }
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal mengunggah gambar.')
    } finally {
      setUploadingImage(false)
    }
  }

  // Helper to calculate simulated SEO score
  const calculateSEOScore = (title, content, thumbnail) => {
    let score = 50
    if (!title || !content) return 0
    if (title.length >= 40 && title.length <= 70) score += 20
    if (content.length > 200) score += 15
    if (thumbnail) score += 15
    return score
  }

  const seoScore = selectedNewsPreview
    ? calculateSEOScore(selectedNewsPreview.title, selectedNewsPreview.content, selectedNewsPreview.thumbnail)
    : 0

  return (
    <AdminLayout>
      <div className="flex flex-col gap-8">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Berita & Agenda
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium">
              Kelola publikasi informasi dan jadwal kegiatan kecamatan secara terpadu.
            </p>
          </div>

          {/* Toggle pill selector */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-[#1a1c23] border border-slate-200/60 dark:border-slate-800 rounded-2xl w-fit shrink-0">
            <button
              onClick={() => {
                setActiveTab('news')
                setCategoryFilter('')
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'news'
                  ? 'bg-white dark:bg-[#252836] text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/50 dark:border-slate-700/60'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Manajemen Berita
            </button>
            <button
              onClick={() => {
                setActiveTab('agenda')
                setCategoryFilter('')
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'agenda'
                  ? 'bg-white dark:bg-[#252836] text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/50 dark:border-slate-700/60'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Kalender Agenda
            </button>
          </div>
        </div>

        {/* Global Notifications */}
        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 border border-red-200 rounded-xl text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 rounded-xl text-xs">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <p className="font-semibold">{successMessage}</p>
          </div>
        )}

        {/* Filters and Actions Bar */}
        <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-5 items-center">
            
            {/* Search Input */}
            <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-[#1e202b] border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 md:col-span-2">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={activeTab === 'news' ? 'Cari judul berita...' : 'Cari judul agenda...'}
                className="bg-transparent border-none outline-none text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 w-full"
              />
            </div>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 dark:bg-[#1e202b] border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="">Semua Kategori</option>
              {(activeTab === 'news' ? NEWS_CATEGORIES : AGENDA_CATEGORIES).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-[#1e202b] border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="">Semua Status</option>
              {STATUSES.map(st => (
                <option key={st.value} value={st.value}>{st.label}</option>
              ))}
            </select>

            {/* Desa/Region Filter */}
            <select
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className="bg-slate-50 dark:bg-[#1e202b] border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="">Semua Desa</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            
            {/* Short Stats info */}
            <div className="flex items-center gap-6 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
              {activeTab === 'news' ? (
                <>
                  <span>Total Berita: <strong className="text-slate-700 dark:text-slate-350">{newsItems.length}</strong></span>
                  {newsStats && <span>Total Pengunjung: <strong className="text-slate-700 dark:text-slate-350">{newsStats.total_visitors}</strong></span>}
                </>
              ) : (
                <span>Total Agenda: <strong className="text-slate-700 dark:text-slate-350">{agendaItems.length}</strong></span>
              )}
            </div>

            {/* + Add Button */}
            <button
              onClick={activeTab === 'news' ? handleOpenCreateNews : handleOpenCreateAgenda}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{activeTab === 'news' ? 'Tambah Berita Baru' : 'Tambah Agenda Baru'}</span>
            </button>
          </div>
        </div>

        {/* Content Listing Table */}
        <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl shadow-sm overflow-hidden">
          
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : activeTab === 'news' ? (
            
            /* NEWS TABLE */
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-850">
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">INFO UTAMA</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">PENULIS</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">TANGGAL</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">STATUS</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">PERFORMA</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60">
                  {newsItems.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-slate-400">Belum ada data berita.</td>
                    </tr>
                  ) : (
                    newsItems.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedNewsPreview(item)}
                        className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors cursor-pointer ${
                          selectedNewsPreview?.id === item.id ? 'bg-slate-50/80 dark:bg-slate-900/50' : ''
                        }`}
                      >
                        {/* Thumbnail & Title */}
                        <td className="px-6 py-4.5 font-bold text-slate-800 dark:text-slate-100 max-w-sm">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 shadow-inner">
                              <img
                                src={item.thumbnail || 'https://images.unsplash.com/photo-1504711434966-e33886168f5c?auto=format&fit=crop&w=120&q=80'}
                                alt="thumb"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase tracking-wider font-semibold">
                                {item.category} · ID: #BRT-2026-{item.id}
                              </span>
                              <span className="text-slate-800 dark:text-white line-clamp-1 mt-0.5">
                                {item.title}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Author */}
                        <td className="px-6 py-4.5 text-slate-650 dark:text-slate-350">
                          <div className="flex items-center gap-2">
                            <div className="w-6.5 h-6.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-[10px] tracking-wide shrink-0">
                              AS
                            </div>
                            <span className="font-semibold text-[11px] truncate">Admin Sektor</span>
                          </div>
                        </td>

                        {/* Created At */}
                        <td className="px-6 py-4.5 text-slate-500 dark:text-slate-400 font-semibold tabular-nums">
                          {formatDate(item.created_at)}
                        </td>

                        {/* Status Badge */}
                        <td className="px-6 py-4.5">
                          <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            item.status === 'publish'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-300'
                          }`}>
                            {item.status === 'publish' ? 'Published' : 'Draft'}
                          </span>
                        </td>

                        {/* Visitor Stats */}
                        <td className="px-6 py-4.5 text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-1.5 font-bold tabular-nums">
                            <Eye className="w-3.5 h-3.5 text-slate-400" />
                            <span>{item.visitor ?? 0}</span>
                          </div>
                        </td>

                        {/* Action Buttons */}
                        <td className="px-6 py-4.5 text-right font-medium">
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleOpenEditNews(item.id)
                              }}
                              className="px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 font-semibold"
                            >
                              Edit
                            </button>
                            <Link
                              to={`/news/${item.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold"
                            >
                              Lihat
                            </Link>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleNewsDelete(item.id, item.title)
                              }}
                              className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            
            /* AGENDA TABLE */
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-850">
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">INFO UTAMA</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">LOKASI</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">WAKTU MULAI</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">WAKTU SELESAI</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider">STATUS</th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60">
                  {agendaItems.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-slate-400">Belum ada data agenda.</td>
                    </tr>
                  ) : (
                    agendaItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                        
                        {/* Title & Info */}
                        <td className="px-6 py-4.5 font-bold text-slate-800 dark:text-slate-100 max-w-sm">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 flex items-center justify-center shrink-0 shadow-inner">
                              {item.thumbnail ? (
                                <img src={item.thumbnail} alt="thumb" className="w-full h-full object-cover rounded-lg" />
                              ) : (
                                <Calendar className="w-5 h-5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase tracking-wider font-semibold">
                                {item.category} · ID: #AGD-2026-{item.id}
                              </span>
                              <span className="text-slate-800 dark:text-white line-clamp-1 mt-0.5">
                                {item.title}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Location */}
                        <td className="px-6 py-4.5 text-slate-650 dark:text-slate-350 max-w-[180px]">
                          <div className="flex items-center gap-1.5 font-semibold">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{item.location || '-'}</span>
                          </div>
                        </td>

                        {/* Start Date */}
                        <td className="px-6 py-4.5 text-slate-500 dark:text-slate-400 font-semibold tabular-nums">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{formatDateTime(item.start_date)}</span>
                          </div>
                        </td>

                        {/* End Date */}
                        <td className="px-6 py-4.5 text-slate-500 dark:text-slate-400 font-semibold tabular-nums">
                          <span>{formatDateTime(item.end_date)}</span>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4.5">
                          <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            item.status === 'publish'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-300'
                          }`}>
                            {item.status === 'publish' ? 'Published' : 'Draft'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4.5 text-right font-medium">
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={() => handleOpenEditAgenda(item.id)}
                              className="px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleAgendaDelete(item.id, item.title)}
                              className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Dynamic Google Search SEO Live Preview Panel */}
        {activeTab === 'news' && (
          <div className="bg-white dark:bg-[#15161c] border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-850">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-500" />
                <span>Google Search SEO Live Preview</span>
              </h3>
              {selectedNewsPreview && (
                <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-950/30 px-3 py-1.5 rounded-xl border border-blue-100 dark:border-blue-900/30">
                  <span className="text-[10px] font-extrabold text-blue-600 dark:text-blue-400">SEO SCORE:</span>
                  <span className="text-xs font-black text-blue-700 dark:text-blue-300">{seoScore}/100</span>
                </div>
              )}
            </div>

            {selectedNewsPreview ? (
              <div className="grid gap-6 md:grid-cols-3 items-start">
                
                {/* Search Simulator Card */}
                <div className="md:col-span-2 p-5 bg-slate-50 dark:bg-[#1b1c25] border border-slate-200/70 dark:border-slate-800/80 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2 text-[10px] text-slate-400">
                    <span>https://cibeureum.tasikmalaya.go.id</span>
                    <ChevronRight className="w-3 h-3" />
                    <span>news</span>
                    <ChevronRight className="w-3 h-3 animate-pulse" />
                    <span>{selectedNewsPreview.id}</span>
                  </div>
                  <h4 className="text-[15px] font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer font-sans leading-snug line-clamp-1 mb-1.5">
                    {selectedNewsPreview.title || 'Judul berita belum dimasukkan.'}
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
                    {selectedNewsPreview.content || 'Isi artikel berita akan ter-index secara otomatis di mesin pencari.'}
                  </p>
                </div>

                {/* SEO Checklist parameters */}
                <div className="bg-slate-50/50 dark:bg-[#1a1c24]/40 rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 space-y-3.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">SEO Checklist</span>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center gap-2 text-slate-650 dark:text-slate-350">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${selectedNewsPreview.title.length >= 40 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      <span>Panjang Judul (Karakter ideal: 40-70)</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-650 dark:text-slate-350">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${selectedNewsPreview.thumbnail ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      <span>Memiliki Gambar Thumbnail utama</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-650 dark:text-slate-350">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${selectedNewsPreview.content.length > 200 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      <span>Panjang Konten Artikel</span>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <p className="text-xs text-slate-450 dark:text-slate-500 py-4 text-center">Silakan pilih berita di tabel untuk menampilkan preview live SEO Google Search.</p>
            )}
          </div>
        )}

        {/* ── CREATE / EDIT NEWS MODAL ── */}
        {showNewsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowNewsModal(false)} />
            
            <form onSubmit={handleNewsSubmit} className="relative w-full max-w-2xl bg-white dark:bg-[#15161c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl z-10 space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingNewsId ? 'Edit Berita' : 'Tambah Berita Baru'}
                </h3>
                <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md text-slate-500 uppercase tracking-wide">
                  Berita Publikasi
                </span>
              </div>

              <div className="grid gap-5">
                
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Judul Berita</label>
                  <input
                    type="text"
                    value={newsForm.title}
                    onChange={(e) => setNewsForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Masukkan judul artikel berita..."
                    required
                    className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                {/* Category & Status */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Kategori</label>
                    <select
                      value={newsForm.category}
                      onChange={(e) => setNewsForm(prev => ({ ...prev, category: e.target.value }))}
                      required
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-850 dark:text-slate-300 focus:outline-none"
                    >
                      <option value="">-- Pilih Kategori --</option>
                      {NEWS_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Status Publikasi</label>
                    <select
                      value={newsForm.status}
                      onChange={(e) => setNewsForm(prev => ({ ...prev, status: e.target.value }))}
                      required
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-850 dark:text-slate-300 focus:outline-none"
                    >
                      {STATUSES.map(st => (
                        <option key={st.value} value={st.value}>{st.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Konten / Isi Artikel</label>
                  <textarea
                    value={newsForm.content}
                    onChange={(e) => setNewsForm(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="Tulis artikel lengkap di sini..."
                    rows={6}
                    required
                    className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none resize-y"
                  />
                </div>

                {/* Upload Thumbnail */}
                <div className="p-5 bg-slate-50/50 dark:bg-[#1a1c23]/40 border border-slate-200 dark:border-slate-800 rounded-2xl">
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-3">Unggah Thumbnail Utama</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageSelect(e, 'news')}
                    disabled={uploadingImage}
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border file:border-slate-200 file:bg-white dark:file:bg-slate-800 dark:file:border-slate-700 dark:file:text-slate-300 file:text-slate-700 file:font-bold cursor-pointer"
                  />
                  {uploadingImage && <p className="text-[10px] text-blue-500 font-semibold mt-2 animate-pulse">Mengunggah gambar...</p>}
                  {newsForm.thumbnail && <p className="text-[10px] text-emerald-600 font-semibold mt-2">✓ Gambar berhasil diunggah</p>}
                </div>

                {/* Date & Region */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Tanggal Rilis Publikasi</label>
                    <input
                      type="datetime-local"
                      value={newsForm.published_at}
                      onChange={(e) => setNewsForm(prev => ({ ...prev, published_at: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-850 dark:text-slate-300 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Wilayah Desa</label>
                    <select
                      value={newsForm.region_id}
                      onChange={(e) => setNewsForm(prev => ({ ...prev, region_id: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-850 dark:text-slate-300 focus:outline-none"
                    >
                      <option value="">Pilih Desa (opsional)</option>
                      {regions.map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>

              {/* Actions footer */}
              <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowNewsModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  {editingNewsId ? 'Simpan Perubahan' : 'Buat Artikel Baru'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── CREATE / EDIT AGENDA MODAL ── */}
        {showAgendaModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowAgendaModal(false)} />
            
            <form onSubmit={handleAgendaSubmit} className="relative w-full max-w-2xl bg-white dark:bg-[#15161c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl z-10 space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingAgendaId ? 'Edit Agenda' : 'Tambah Agenda Baru'}
                </h3>
                <span className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/20 px-2.5 py-1 rounded-md text-indigo-500 uppercase tracking-wide">
                  Kalender Agenda
                </span>
              </div>

              <div className="grid gap-5">
                
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Judul Agenda</label>
                  <input
                    type="text"
                    value={agendaForm.title}
                    onChange={(e) => setAgendaForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Masukkan nama / judul agenda rapat..."
                    required
                    className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                {/* Location & Category */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Lokasi / Venue</label>
                    <input
                      type="text"
                      value={agendaForm.location}
                      onChange={(e) => setAgendaForm(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="Contoh: Balai Desa Cibeureum"
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Kategori</label>
                    <select
                      value={agendaForm.category}
                      onChange={(e) => setAgendaForm(prev => ({ ...prev, category: e.target.value }))}
                      required
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-850 dark:text-slate-300 focus:outline-none"
                    >
                      <option value="">-- Pilih Kategori --</option>
                      {AGENDA_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Deskripsi Agenda</label>
                  <textarea
                    value={agendaForm.description}
                    onChange={(e) => setAgendaForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Tulis deskripsi / lampiran agenda di sini..."
                    rows={4}
                    className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none resize-y"
                  />
                </div>

                {/* Upload Image thumbnail (optional) */}
                <div className="p-5 bg-slate-50/50 dark:bg-[#1a1c23]/40 border border-slate-200 dark:border-slate-800 rounded-2xl">
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-3">Gambar Agenda (opsional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageSelect(e, 'agenda')}
                    disabled={uploadingImage}
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border file:border-slate-200 file:bg-white dark:file:bg-slate-800 dark:file:border-slate-700 dark:file:text-slate-300 file:text-slate-700 file:font-bold cursor-pointer"
                  />
                  {uploadingImage && <p className="text-[10px] text-blue-500 font-semibold mt-2 animate-pulse">Mengunggah gambar...</p>}
                  {agendaForm.thumbnail && <p className="text-[10px] text-emerald-600 font-semibold mt-2">✓ Gambar berhasil diunggah</p>}
                </div>

                {/* Start Date & End Date */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide font-sans">Waktu Mulai</label>
                    <input
                      type="datetime-local"
                      value={agendaForm.start_date}
                      onChange={(e) => setAgendaForm(prev => ({ ...prev, start_date: e.target.value }))}
                      required
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-850 dark:text-slate-300 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide font-sans">Waktu Selesai</label>
                    <input
                      type="datetime-local"
                      value={agendaForm.end_date}
                      onChange={(e) => setAgendaForm(prev => ({ ...prev, end_date: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-850 dark:text-slate-300 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Status & Region */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5 sm:col-span-1">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Status</label>
                    <select
                      value={agendaForm.status}
                      onChange={(e) => setAgendaForm(prev => ({ ...prev, status: e.target.value }))}
                      required
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-855 dark:text-slate-300 focus:outline-none"
                    >
                      {STATUSES.map(st => (
                        <option key={st.value} value={st.value}>{st.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5 sm:col-span-1">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Waktu Rilis Publikasi</label>
                    <input
                      type="datetime-local"
                      value={agendaForm.published_at}
                      onChange={(e) => setAgendaForm(prev => ({ ...prev, published_at: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-855 dark:text-slate-300 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-1">
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide font-sans">Wilayah Desa</label>
                    <select
                      value={agendaForm.region_id}
                      onChange={(e) => setAgendaForm(prev => ({ ...prev, region_id: e.target.value }))}
                      required
                      className="w-full bg-slate-50 dark:bg-[#1a1c23] border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl text-xs text-slate-855 dark:text-slate-300 focus:outline-none"
                    >
                      <option value="">Pilih Desa</option>
                      {regions.map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>

              {/* Actions footer */}
              <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowAgendaModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  {editingAgendaId ? 'Simpan Perubahan' : 'Buat Agenda Baru'}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </AdminLayout>
  )
}

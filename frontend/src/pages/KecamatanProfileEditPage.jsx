import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MapPin,
  Mail,
  Phone,
  Image as ImageIcon,
  Save,
  CheckCircle,
  AlertCircle,
  Users,
  User,
  Calendar,
  Download,
  Plus,
  Trash2,
  Edit,
  Eye,
  Info,
  HelpCircle
} from 'lucide-react'
import AdminLayout from '../components/AdminLayout'
import { api } from '../lib/api'
import { getCachedRegions } from '../lib/regionsCache'
import { useRegionProfile } from '../hooks/useRegionProfile'

// Social Media Custom SVG Icons
const Instagram = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

const Facebook = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
)

const HierarchyIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="9" y="3" width="6" height="4" rx="1" />
    <rect x="2" y="14" width="6" height="4" rx="1" />
    <rect x="16" y="14" width="6" height="4" rx="1" />
    <path d="M12 7v4" />
    <path d="M5 11h14v3" />
    <path d="M5 11v3" />
  </svg>
)

const LEVEL_LABELS = {
  head: 'Camat / Lurah',
  secretary: 'Sekretaris',
  subag: 'Kasubag',
  kasi: 'Kasi / Kepala Seksi',
  functional: 'Staf / Honorer'
}

export default function KecamatanProfileEditPage() {
  const { region } = useRegionProfile()
  const navigate = useNavigate()
  
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState('info') // 'info', 'sejarah', 'visimisi', 'camat', 'struktur'
  const [currentPage, setCurrentPage] = useState(1)

  // General & History Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: '',
    address: '',
    email: '',
    telephone: '',
    instagram: '',
    facebook: '',
    land_area: '',
    bps_code: '',
    organizational_structure: ''
  })
  const [sejarahText, setSejarahText] = useState('')
  const [visiMisiText, setVisiMisiText] = useState('')

  // Camat (Leader) Form State
  const [camatForm, setCamatForm] = useState({
    camat_name: '',
    camat_role: '',
    camat_nip: '',
    camat_image: '',
    greeting_text: '',
    vision: '',
    mission: '',
    year_of_service_start: 2024,
    year_of_service_end: 2029
  })

  // Government Structures List State (Pegawai)
  const [aparaturList, setAparaturList] = useState([])
  const [regionsList, setRegionsList] = useState([])

  // Modal employee state (Create / Edit)
  const [showAparaturModal, setShowAparaturModal] = useState(false)
  const [editingAparaturId, setEditingAparaturId] = useState(null)
  const [aparaturForm, setAparaturForm] = useState({
    region_id: '',
    title: '',
    name: '',
    nip: '',
    level: 'functional',
    order: 0,
    image: ''
  })

  // Status Loaders
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingAparaturImage, setUploadingAparaturImage] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Pagination & Helper calculations
  const ITEMS_PER_PAGE = 4
  const totalPages = Math.ceil(aparaturList.length / ITEMS_PER_PAGE) || 1
  
  // Ensure current page does not overshoot if list shrinks
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [aparaturList, totalPages, currentPage])

  const paginatedAparatur = aparaturList.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )
  const startIndex = aparaturList.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0
  const endIndex = Math.min(currentPage * ITEMS_PER_PAGE, aparaturList.length)

  const getAparaturPhoto = (name, imgUrl) => {
    if (imgUrl) return imgUrl
    if (name.includes('Wahyudi')) {
      return 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120&h=120'
    }
    if (name.includes('Siti Aminah')) {
      return 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120'
    }
    if (name.includes('Rudi Hartono')) {
      return 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120'
    }
    if (name.includes('Maya Puspa')) {
      return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120&h=120'
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=005CAF&color=fff`
  }

  // Load All Profile Data
  const loadProfileData = useCallback(async () => {
    if (!region?.id) return
    setLoading(true)
    setError('')
    try {
      // Fetch Kecamatan Profile
      const profileResp = await api.get('/kecamatan/profile')
      const profileData = profileResp.data.data ?? {}

      setProfileForm({
        name: profileData.name || '',
        address: profileData.address || '',
        email: profileData.email || '',
        telephone: profileData.telephone || '',
        instagram: profileData.instagram || '',
        facebook: profileData.facebook || '',
        land_area: profileData.land_area || '',
        bps_code: profileData.bps_code || '',
        organizational_structure: profileData.organizational_structure || ''
      })

      // Parse history + VisiMisi
      const rawHistory = profileData.history || ''
      const parts = rawHistory.split('<!--VISIMISI-->')
      setSejarahText(parts[0] || '')
      setVisiMisiText(parts[1] || '')

      // Fetch Camat/Leader Profile
      try {
        const camatResp = await api.get('/public/leader-profile')
        if (camatResp.data.data) {
          setCamatForm(camatResp.data.data)
        }
      } catch {
        // leader profile may not exist yet, fallback to default structure
      }

      // Fetch Government Structures (Aparatur) for current region
      try {
        const structuresResp = await api.get(`/kecamatan/government-structures?region_id=${region.id}`)
        setAparaturList(structuresResp.data.data ?? [])
      } catch {
        // Fallback
      }

      // Fetch regions list (for employee dropdowns)
      try {
        const regionsData = await getCachedRegions()
        setRegionsList(regionsData)
      } catch {
        // ignore
      }

    } catch (err) {
      setError('Gagal memuat profil kecamatan.')
    } finally {
      setLoading(false)
    }
  }, [region])

  useEffect(() => {
    loadProfileData()
  }, [loadProfileData])

  // Clear success notification after delay
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 4000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  // Save General Profile (Tab 1, 2, 3)
  const saveGeneralProfile = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')
    setSaving(true)

    const combinedHistory = sejarahText + '<!--VISIMISI-->' + visiMisiText

    try {
      await api.put('/kecamatan/profile', {
        ...profileForm,
        history: combinedHistory
      })
      setSuccessMessage('Profil umum kecamatan berhasil disimpan.')
      loadProfileData()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memperbarui profil.')
    } finally {
      setSaving(false)
    }
  }

  // Save Camat Profile (Tab 4)
  const saveCamatProfile = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')
    setSaving(true)

    try {
      await api.post('/kecamatan/leader-profiles', {
        ...camatForm,
        region_id: region.id // Upsert for the kecamatan region
      })
      setSuccessMessage('Sambutan & Profil Camat berhasil diperbarui.')
      loadProfileData()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memperbarui profil Camat.')
    } finally {
      setSaving(false)
    }
  }

  // Upload Camat photo file
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('photo', file)
      const res = await api.post('/kecamatan/leader-profiles/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setCamatForm({ ...camatForm, camat_image: res.data.data.path })
      setSuccessMessage('Foto Camat berhasil diunggah.')
    } catch (err) {
      setError('Gagal mengunggah foto Camat.')
    } finally {
      setUploadingImage(false)
    }
  }

  const handleAparaturPhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAparaturImage(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('photo', file)
      const res = await api.post('/kecamatan/government-structures/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setAparaturForm(prev => ({ ...prev, image: res.data.data.path }))
      setSuccessMessage('Foto aparatur berhasil diunggah.')
    } catch (err) {
      setError('Gagal mengunggah foto aparatur.')
    } finally {
      setUploadingAparaturImage(false)
    }
  }

  // CRUD: Government Structure employee (Tab 5)
  const openCreateAparaturModal = () => {
    setError('')
    setEditingAparaturId(null)
    setAparaturForm({
      region_id: region.id,
      title: '',
      name: '',
      nip: '',
      level: 'functional',
      order: aparaturList.length + 1,
      image: ''
    })
    setShowAparaturModal(true)
  }

  const openEditAparaturModal = (item) => {
    setError('')
    setEditingAparaturId(item.id)
    setAparaturForm({
      region_id: item.region_id || region.id,
      title: item.title || '',
      name: item.name || '',
      nip: item.nip || '',
      level: item.level || 'functional',
      order: item.order || 0,
      image: item.image || ''
    })
    setShowAparaturModal(true)
  }

  const handleAparaturSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      if (editingAparaturId) {
        await api.put(`/kecamatan/government-structures/${editingAparaturId}`, aparaturForm)
        setSuccessMessage('Data aparatur berhasil diperbarui.')
      } else {
        await api.post('/kecamatan/government-structures', aparaturForm)
        setSuccessMessage('Data aparatur berhasil ditambahkan.')
      }
      setShowAparaturModal(false)
      loadProfileData()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal menyimpan data aparatur.')
    } finally {
      setSaving(false)
    }
  }

  const handleAparaturDelete = async (id, name) => {
    const confirmed = window.confirm(`Hapus data aparatur '${name}'?`)
    if (!confirmed) return
    setError('')
    try {
      await api.delete(`/kecamatan/government-structures/${id}`)
      setSuccessMessage('Data aparatur berhasil dihapus.')
      loadProfileData()
    } catch (err) {
      setError('Gagal menghapus data aparatur.')
    }
  }

  const handleExportCSV = () => {
    if (aparaturList.length === 0) return
    const headers = ['Nama Lengkap', 'NIP/ID', 'Jabatan', 'Level']
    const rows = aparaturList.map(a => [a.name, a.nip || '-', a.title, LEVEL_LABELS[a.level]])
    const csvContent = [headers.join(','), ...rows.map(r => r.map(val => `"${val}"`).join(','))].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.setAttribute('download', `Aparatur_Kecamatan_${region.name}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Count structure statistics
  const countASN = aparaturList.filter(a => a.level !== 'functional').length
  const countHonor = aparaturList.filter(a => a.level === 'functional').length

  return (
    <AdminLayout>
      
      {/* ── Page Header ── */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Profil Kecamatan
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Kelola data fundamental, sejarah, dan struktur organisasi pemerintahan kecamatan.
          </p>
        </div>
        
        {/* Last updated badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-900 text-[10px] font-bold text-slate-500 dark:text-slate-400 rounded-lg shrink-0 border border-slate-200/40 dark:border-slate-800/80">
          <Calendar className="w-3.5 h-3.5" />
          <span>Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
      </div>

      {/* ── Navigation Tabs ── */}
      <div className="flex border-b border-slate-200 dark:border-slate-850 mb-8 overflow-x-auto pb-px gap-2 select-none">
        {[
          { id: 'info', label: 'Informasi Kecamatan' },
          { id: 'sejarah', label: 'Sejarah' },
          { id: 'visimisi', label: 'Visi & Misi' },
          { id: 'camat', label: 'Sambutan Camat' },
          { id: 'struktur', label: 'Struktur Pemerintahan' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'text-[#005CAF] border-[#005CAF] dark:text-[#54A0FE] dark:border-[#54A0FE]'
                : 'text-slate-400 hover:text-slate-700 border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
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

      {/* ── Loading Spinner ── */}
      {loading && (
        <div className="text-center py-16">
          <div className="inline-block w-8 h-8 border-4 border-[#005CAF] border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-xs text-slate-500">Memuat detail profil...</p>
        </div>
      )}

      {!loading && (
        <>
          {/* ── TAB 1: INFORMASI KECAMATAN ── */}
          {activeTab === 'info' && (
            <form onSubmit={saveGeneralProfile} className="grid gap-6 md:grid-cols-3 items-start">
              <div className="md:col-span-2 space-y-6">
                
                {/* General Info Card */}
                <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-[#005CAF] rounded-full inline-block"></span>
                    Informasi Umum
                  </h3>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Resmi Kecamatan</label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        required
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kode BPS</label>
                      <input
                        type="text"
                        value={profileForm.bps_code}
                        onChange={(e) => setProfileForm({ ...profileForm, bps_code: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Luas Wilayah (km²)</label>
                      <input
                        type="text"
                        value={profileForm.land_area}
                        onChange={(e) => setProfileForm({ ...profileForm, land_area: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Card */}
                <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-[#005CAF] rounded-full inline-block"></span>
                    Detail Hubungi Kami
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        Alamat Kantor
                      </label>
                      <textarea
                        rows={2}
                        value={profileForm.address}
                        onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 leading-relaxed font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        Email Resmi
                      </label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        Nomor Telepon
                      </label>
                      <input
                        type="text"
                        value={profileForm.telephone}
                        onChange={(e) => setProfileForm({ ...profileForm, telephone: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* Social Media Card */}
                <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-[#005CAF] rounded-full inline-block"></span>
                    Tautan Media Sosial
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Instagram className="w-3.5 h-3.5 text-slate-400" />
                        Instagram Username
                      </label>
                      <input
                        type="text"
                        placeholder="@kec.cibeureum"
                        value={profileForm.instagram}
                        onChange={(e) => setProfileForm({ ...profileForm, instagram: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Facebook className="w-3.5 h-3.5 text-slate-400" />
                        Facebook Page
                      </label>
                      <input
                        type="text"
                        placeholder="Kecamatan Cibeureum Tasikmalaya"
                        value={profileForm.facebook}
                        onChange={(e) => setProfileForm({ ...profileForm, facebook: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Side Column: Organization Structure Diagram */}
              <div className="space-y-6">
                
                {/* Diagram preview */}
                <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-[#005CAF] rounded-full inline-block"></span>
                    Struktur Organisasi
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                        URL Bagan Gambar
                      </label>
                      <input
                        type="text"
                        value={profileForm.organizational_structure}
                        onChange={(e) => setProfileForm({ ...profileForm, organizational_structure: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>

                    <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden p-2 bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center min-h-[180px]">
                      {profileForm.organizational_structure ? (
                        <div className="w-full flex flex-col gap-2">
                          <img
                            src={profileForm.organizational_structure}
                            alt="Struktur Organisasi"
                            className="w-full max-h-[220px] object-contain rounded-xl border bg-white shadow-xs"
                          />
                        </div>
                      ) : (
                        <div className="text-center py-6 text-slate-400">
                          <ImageIcon className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="text-[10px] font-semibold">Live Preview Struktur Organisasi</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Save block */}
                <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-[#005CAF] hover:bg-[#004b90] disabled:bg-slate-300 text-white text-xs font-bold rounded-xl shadow-lg transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Menyimpan...' : 'Simpan Profil'}</span>
                  </button>
                </div>

              </div>
            </form>
          )}

          {/* ── TAB 2: SEJARAH ── */}
          {activeTab === 'sejarah' && (
            <form onSubmit={saveGeneralProfile} className="space-y-6">
              <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                  <span className="w-1.5 h-3.5 bg-[#005CAF] rounded-full inline-block"></span>
                  Sejarah Singkat Kecamatan
                </h3>
                
                <textarea
                  rows={15}
                  value={sejarahText}
                  onChange={(e) => setSejarahText(e.target.value)}
                  placeholder="Tuliskan latar belakang dan sejarah perkembangan kecamatan..."
                  className="w-full px-4 py-3 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 leading-relaxed font-semibold"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-3 bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Sejarah'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ── TAB 3: VISI & MISI ── */}
          {activeTab === 'visimisi' && (
            <form onSubmit={saveGeneralProfile} className="space-y-6">
              <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                  <span className="w-1.5 h-3.5 bg-[#005CAF] rounded-full inline-block"></span>
                  Visi & Misi Kecamatan
                </h3>
                
                <textarea
                  rows={15}
                  value={visiMisiText}
                  onChange={(e) => setVisiMisiText(e.target.value)}
                  placeholder="Tuliskan visi dan misi pembangunan kecamatan..."
                  className="w-full px-4 py-3 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 leading-relaxed font-semibold"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-3 bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Visi & Misi'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ── TAB 4: SAMBUTAN CAMAT ── */}
          {activeTab === 'camat' && (
            <form onSubmit={saveCamatProfile} className="grid gap-6 md:grid-cols-3 items-start">
              <div className="md:col-span-2 space-y-6">
                
                {/* Camat Information */}
                <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-[#005CAF] rounded-full inline-block"></span>
                    Informasi Camat
                  </h3>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Camat Lengkap</label>
                      <input
                        type="text"
                        value={camatForm.camat_name}
                        onChange={(e) => setCamatForm({ ...camatForm, camat_name: e.target.value })}
                        required
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">NIP Camat</label>
                      <input
                        type="text"
                        value={camatForm.camat_nip}
                        onChange={(e) => setCamatForm({ ...camatForm, camat_nip: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jabatan / Role</label>
                      <input
                        type="text"
                        placeholder="Camat Kecamatan Cibeureum"
                        value={camatForm.camat_role}
                        onChange={(e) => setCamatForm({ ...camatForm, camat_role: e.target.value })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-semibold">Tahun Mulai Jabatan</label>
                      <input
                        type="number"
                        value={camatForm.year_of_service_start}
                        onChange={(e) => setCamatForm({ ...camatForm, year_of_service_start: parseInt(e.target.value) })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-semibold">Tahun Selesai Jabatan</label>
                      <input
                        type="number"
                        value={camatForm.year_of_service_end}
                        onChange={(e) => setCamatForm({ ...camatForm, year_of_service_end: parseInt(e.target.value) })}
                        className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* Camat Greeting Text */}
                <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-[#005CAF] rounded-full inline-block"></span>
                    Sambutan Resmi Camat
                  </h3>
                  
                  <textarea
                    rows={8}
                    value={camatForm.greeting_text}
                    onChange={(e) => setCamatForm({ ...camatForm, greeting_text: e.target.value })}
                    placeholder="Masukkan sambutan hangat camat untuk warga..."
                    className="w-full px-4 py-3 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 leading-relaxed font-semibold"
                  />
                </div>

              </div>

              {/* Side: Photo Camat & Submit */}
              <div className="space-y-6">
                
                {/* Camat Image Card */}
                <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-[#005CAF] rounded-full inline-block"></span>
                    Foto Resmi Camat
                  </h3>

                  <div className="space-y-4">
                    <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden p-2 bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center min-h-[220px]">
                      {camatForm.camat_image ? (
                        <img
                          src={camatForm.camat_image}
                          alt="Foto Camat"
                          className="w-full max-h-[260px] object-contain rounded-xl border bg-white shadow-xs"
                        />
                      ) : (
                        <div className="text-center py-6 text-slate-400">
                          <ImageIcon className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="text-[10px] font-semibold">Foto Camat belum tersedia</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Upload Foto Baru</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        disabled={uploadingImage}
                        className="text-xs file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border file:border-slate-200 file:bg-white dark:file:bg-slate-850 dark:file:text-slate-200 dark:file:border-slate-800 file:text-xs file:font-semibold"
                      />
                      {uploadingImage && <p className="text-[10px] text-blue-500 mt-1 font-semibold">Mengunggah foto...</p>}
                    </div>
                  </div>
                </div>

                {/* Save button */}
                <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-[#005CAF] hover:bg-[#004b90] disabled:bg-slate-300 text-white text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Menyimpan...' : 'Simpan Sambutan'}</span>
                  </button>
                </div>

              </div>
            </form>
          )}

          {/* ── TAB 5: STRUKTUR PEMERINTAHAN (Aparatur/Pegawai CRUD) ── */}
          {activeTab === 'struktur' && (
            <div className="space-y-6">
              
              {/* Data Table Panel */}
              <div className="bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden hover:shadow-md transition-all duration-300">
                
                {/* Table Header area */}
                <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-sm font-bold text-slate-850 dark:text-white">Data Aparatur Sipil</h2>
                    <span className="px-2.5 py-0.5 bg-[#E8F1FC] text-[#005CAF] dark:bg-blue-950/40 dark:text-[#54A0FE] text-[10px] font-bold rounded-full">
                      {aparaturList.length} Pegawai
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleExportCSV}
                      disabled={aparaturList.length === 0}
                      className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-750 dark:text-slate-300 cursor-pointer disabled:opacity-50 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#005CAF]" />
                      <span className="text-[#005CAF]">Export</span>
                    </button>
                    
                    <button
                      onClick={openCreateAparaturModal}
                      className="flex items-center gap-1.5 px-4 py-2 bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all hover:scale-102"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Aparatur</span>
                    </button>
                  </div>
                </div>

                {/* Table list */}
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-xs font-semibold">
                    <thead className="bg-slate-50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                      <tr>
                        <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Foto</th>
                        <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Nama Lengkap</th>
                        <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Jabatan</th>
                        <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black">Status Kepegawaian</th>
                        <th className="px-6 py-3.5 uppercase tracking-wider text-[10px] font-black text-right pr-8">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800/80">
                      {aparaturList.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-12 text-center text-slate-400 font-normal">
                            Belum ada data aparatur sipil terdaftar.
                          </td>
                        </tr>
                      ) : (
                        paginatedAparatur.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                            {/* Photo avatar */}
                            <td className="px-6 py-4">
                              <img
                                src={getAparaturPhoto(item.name, item.image)}
                                alt={item.name}
                                className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-800 shadow-xs object-cover"
                              />
                            </td>
                            {/* Name & NIP */}
                            <td className="px-6 py-4">
                              <div className="text-slate-850 dark:text-slate-100 font-bold text-[13px]">{item.name}</div>
                              <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-medium">
                                {item.nip ? `NIP: ${item.nip}` : `ID: ${item.id}`}
                              </div>
                            </td>
                            {/* Jabatan */}
                            <td className="px-6 py-4 text-slate-600 dark:text-slate-400 font-semibold text-[13px]">
                              {item.title}
                            </td>
                            {/* Status Kepegawaian badge */}
                            <td className="px-6 py-4">
                              <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                                item.level === 'functional'
                                  ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                  : 'bg-[#E8F1FC] text-[#005CAF] dark:bg-blue-950/40 dark:text-[#54A0FE]'
                              }`}>
                                {item.level === 'functional' ? 'Tenaga Honor' : 'Aktif / PNS'}
                              </span>
                            </td>
                            {/* Actions */}
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2.5 justify-end pr-2 text-slate-400">
                                <button
                                  onClick={() => openEditAparaturModal(item)}
                                  className="hover:text-[#005CAF] hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-all"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleAparaturDelete(item.id, item.name)}
                                  className="hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-lg transition-all"
                                  title="Hapus"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer info */}
                <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span>
                    {aparaturList.length > 0
                      ? `Menampilkan ${startIndex} - ${endIndex} dari ${aparaturList.length} Pegawai`
                      : 'Menampilkan 0 Pegawai'}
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

              {/* Bottom Grid layout */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                
                {/* Left Card: Ringkasan Struktur */}
                <div className="bg-[#E8F1FC]/60 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/30 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-200/40 dark:border-slate-800/80 pb-3 mb-5 flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#005CAF]/10 flex items-center justify-center">
                        <Info className="w-3.5 h-3.5 text-[#005CAF]" />
                      </div>
                      <span>Ringkasan Struktur</span>
                    </h3>
                    
                    <div className="space-y-3.5 font-bold text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Total ASN (PNS/PPPK)</span>
                        <span className="text-slate-850 dark:text-white text-xs">{countASN}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Tenaga Honor (THL)</span>
                        <span className="text-slate-850 dark:text-white text-xs">{countHonor}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Jabatan Kosong</span>
                        <span className="text-rose-500 text-xs">1</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Persentase Kehadiran</span>
                        <span className="text-[#005CAF] dark:text-[#54A0FE] text-xs">98.5%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Card: Visualisasi Hierarki */}
                <div className="md:col-span-2 bg-[#E8F1FC]/60 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/30 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition-all duration-300 min-h-[162px]">
                  <div>
                    <h3 className="text-xs font-bold text-slate-850 dark:text-white">Visualisasi Hierarki</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-semibold">
                      Gunakan mode bagan untuk melihat struktur organisasi secara visual untuk laporan tahunan atau profil publik.
                    </p>
                  </div>

                  <button
                    onClick={() => navigate('/profil?tab=struktur')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold rounded-xl shadow-md mt-4 self-start cursor-pointer transition-all hover:scale-102"
                  >
                    <HierarchyIcon className="w-4 h-4" />
                    <span>Buka Bagan Struktur</span>
                  </button>
                </div>

              </div>

            </div>
          )}
        </>
      )}

      {/* ── EMPLOYEES POPUP MODAL (Tab 5 CRUD Modal) ── */}
      {showAparaturModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setShowAparaturModal(false)} />
          <form onSubmit={handleAparaturSubmit} className="relative w-full max-w-lg bg-white dark:bg-[#15161C] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl z-10 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">
              {editingAparaturId ? 'Edit Data Aparatur' : 'Tambah Data Aparatur'}
            </h3>
            
            <div className="grid gap-3.5">
              <div className="flex items-center gap-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="w-16 h-16 rounded-full border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                  {aparaturForm.image ? (
                    <img src={aparaturForm.image} alt="Aparatur" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Foto Profil</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAparaturPhotoUpload}
                    disabled={uploadingAparaturImage}
                    className="text-[11px] text-slate-500 file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border file:border-slate-200 dark:file:border-slate-800 dark:file:bg-slate-805 file:text-[10px] file:font-bold file:text-[#005CAF] hover:file:bg-blue-50 dark:hover:file:bg-slate-700 cursor-pointer"
                  />
                  {uploadingAparaturImage && <span className="text-[9px] text-[#005CAF] font-semibold animate-pulse mt-0.5">Mengunggah foto...</span>}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Nama Lengkap</label>
                <input
                  type="text"
                  value={aparaturForm.name}
                  onChange={(e) => setAparaturForm({ ...aparaturForm, name: e.target.value })}
                  required
                  placeholder="Contoh: Drs. Wahyudi, M.Si"
                  className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">NIP atau ID Pegawai</label>
                <input
                  type="text"
                  value={aparaturForm.nip}
                  onChange={(e) => setAparaturForm({ ...aparaturForm, nip: e.target.value })}
                  placeholder="Contoh: 197402122000031001"
                  className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Jabatan / Judul</label>
                <input
                  type="text"
                  value={aparaturForm.title}
                  onChange={(e) => setAparaturForm({ ...aparaturForm, title: e.target.value })}
                  required
                  placeholder="Contoh: Sekretaris Kecamatan"
                  className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Level Kepegawaian</label>
                <select
                  value={aparaturForm.level}
                  onChange={(e) => setAparaturForm({ ...aparaturForm, level: e.target.value })}
                  required
                  className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                >
                  <option value="head">Camat / Lurah</option>
                  <option value="secretary">Sekretaris</option>
                  <option value="subag">Kasubag</option>
                  <option value="kasi">Kasi / Kepala Seksi</option>
                  <option value="functional">Staf / Honorer</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Urutan Urutan (Order)</label>
                <input
                  type="number"
                  value={aparaturForm.order}
                  onChange={(e) => setAparaturForm({ ...aparaturForm, order: parseInt(e.target.value) })}
                  required
                  className="px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:bg-slate-900 font-semibold"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowAparaturModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#005CAF] hover:bg-[#004b90] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}

    </AdminLayout>
  )
}

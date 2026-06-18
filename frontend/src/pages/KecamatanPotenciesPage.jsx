import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { getCachedRegions } from '../lib/regionsCache'
import { useRegionProfile } from '../hooks/useRegionProfile'
import AdminLayout from '../components/AdminLayout'
import { Search, Trash2, Globe, AlertCircle, CheckCircle } from 'lucide-react'

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'
}

export default function KecamatanPotenciesPage() {
  const { region } = useRegionProfile()
  const [items, setItems] = useState([])
  const [regions, setRegions] = useState([])
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', description: '', thumbnail: '', region_id: '' })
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
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [itemsResp, regionsResp] = await Promise.all([
        api.get('/kecamatan/potencies', {
          params: {
            keyword: keyword || undefined,
            region_id: regionId || undefined,
            per_page: 20,
            sort_by: 'created_at',
            sort_order: 'desc',
          },
        }),
        getCachedRegions(),
      ])

      setItems(itemsResp.data.data.items ?? [])
      setRegions(regionsResp)
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memuat daftar potensi.')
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
    const confirmed = window.confirm(`Hapus potensi '${name}'?`)
    if (!confirmed) return

    try {
      await api.delete(`/kecamatan/potencies/${id}`)
      setSuccessMessage('Potensi desa berhasil dihapus.')
      loadItems()
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal menghapus potensi.')
    }
  }

  const openEditModal = async (id) => {
    setEditError('')
    setEditLoading(true)
    try {
      const resp = await api.get(`/kecamatan/potencies/${id}`)
      const data = resp.data.data ?? {}
      setEditingId(id)
      setEditForm({
        name: data.name || '',
        description: data.description || '',
        thumbnail: data.thumbnail || '',
        region_id: data.region?.id || '',
      })
      setShowEditModal(true)
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Gagal memuat detail potensi.')
    } finally {
      setEditLoading(false)
    }
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setEditError('')
    setEditLoading(true)
    try {
      await api.put(`/kecamatan/potencies/${editingId}`, editForm)
      setSuccessMessage('Potensi desa berhasil diperbarui.')
      setShowEditModal(false)
      setEditingId(null)
      loadItems()
    } catch (err) {
      setEditError(err?.response?.data?.message ?? 'Gagal memperbarui potensi.')
    } finally {
      setEditLoading(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          Kelola Potensi Desa
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Periksa potensi desa dan hapus item yang sudah tidak aktif atau tidak valid.
        </p>
      </div>

        {error && (
          <div className="flex items-center gap-3 p-4 mb-6 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 border border-red-200 rounded-xl text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="flex items-center gap-3 p-4 mb-6 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 rounded-xl text-sm">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <p className="font-medium">{successMessage}</p>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-[1fr_260px] mb-6">
          <div className="flex items-center gap-3 bg-white dark:bg-[#1a1a1e] border border-gray-200 dark:border-gray-800 rounded-2xl p-4 shadow-sm">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nama potensi..."
              className="w-full bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none"
            />
          </div>
          <div className="bg-white dark:bg-[#1a1a1e] border border-gray-200 dark:border-gray-800 rounded-2xl p-4 shadow-sm">
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Filter Wilayah Desa</label>
            <select
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className="mt-3 w-full rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none"
            >
              <option value="">Semua Desa</option>
              {regions.map((regionItem) => (
                <option key={regionItem.id} value={regionItem.id}>{regionItem.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-[#1a1a1e] border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Nama Potensi</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Wilayah</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Dibuat</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td className="px-4 py-8 text-center text-sm text-gray-500" colSpan="4">Memuat potensi...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-sm text-gray-500" colSpan="4">Belum ada potensi desa.</td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="font-semibold text-gray-900 dark:text-gray-100 line-clamp-2">{item.name}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2">
                        <Globe className="w-4 h-4 text-sky-500" />
                        <span>{item.region?.name ?? 'Tidak diketahui'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400">{formatDate(item.created_at)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => openEditModal(item.id)}
                          className="text-sm text-sky-600 hover:text-sky-800"
                        >Edit</button>
                        <Link
                          to={`/potencies/${item.id}`}
                          className="text-sm text-sky-600 hover:text-sky-800"
                        >Lihat</Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.name)}
                          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40" onClick={() => setShowEditModal(false)} />
            <form onSubmit={handleEditSubmit} className="relative w-full max-w-2xl bg-white dark:bg-[#0f1112] rounded-2xl p-6 shadow-lg z-10">
              <h3 className="text-lg font-bold mb-3">Edit Potensi Desa</h3>
              {editError && <div className="text-sm text-red-600 mb-2">{editError}</div>}
              <div className="grid gap-3">
                <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} placeholder="Nama Potensi" required className="w-full px-3 py-2 rounded-lg border" />
                <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} placeholder="Deskripsi" rows={5} required className="w-full px-3 py-2 rounded-lg border" />
                <input value={editForm.thumbnail} onChange={(e) => setEditForm({ ...editForm, thumbnail: e.target.value })} placeholder="URL Thumbnail" required className="w-full px-3 py-2 rounded-lg border" />
                <select value={editForm.region_id} onChange={(e) => setEditForm({ ...editForm, region_id: e.target.value })} className="w-full px-3 py-2 rounded-lg border">
                  <option value="">Pilih Desa (opsional)</option>
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 rounded-lg border">Batal</button>
                <button type="submit" disabled={editLoading} className="px-4 py-2 rounded-lg bg-emerald-500 text-white">{editLoading ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
              </div>
            </form>
          </div>
        )}
    </AdminLayout>
  )
}

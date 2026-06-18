import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MapPin, Calendar, User, Share2, ArrowRight } from 'lucide-react'
import { api } from '../lib/api'
import { resolveStorageUrl } from '../lib/storage'

export default function PotensiDetailModal({ isOpen, potencyId, onClose, potency: initialPotency }) {
  const [potency, setPotency] = useState(initialPotency || null)
  const [loading, setLoading] = useState(!initialPotency && isOpen)

  useEffect(() => {
    if (!isOpen || !potencyId) return

    if (initialPotency) {
      setPotency(initialPotency)
      return
    }

    const fetchDetail = async () => {
      setLoading(true)
      try {
        const res = await api.get(`/public/potencies/${potencyId}`)
        if (res.data?.data) {
          setPotency(res.data.data)
        }
      } catch (err) {
        console.error('Failed to fetch potency detail:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchDetail()
  }, [isOpen, potencyId, initialPotency])

  if (!isOpen) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 z-10 bg-white border-b border-gray-100 flex items-center justify-between p-6">
                <h2 className="text-xl font-bold text-gray-900 flex-1 truncate">Detail Potensi</h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0 ml-2"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Content */}
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"></div>
                    <p className="text-gray-500 text-sm font-medium">Memuat detail...</p>
                  </div>
                </div>
              ) : potency ? (
                <div className="p-6 md:p-10 space-y-6">
                  {/* Image */}
                  <div className="rounded-2xl overflow-hidden h-80 bg-gray-100">
                    <img
                      src={resolveStorageUrl(potency.thumbnail)}
                      alt={potency.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null
                        e.target.src = "https://images.unsplash.com/photo-1596404118943-4613b567ef40?auto=format&fit=crop&q=80&w=800"
                      }}
                    />
                  </div>

                  {/* Title */}
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2 font-serif">
                      {potency.name}
                    </h1>
                    
                    {/* Meta Info */}
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      {potency.region && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4 text-blue-600" />
                          <span>{potency.region.name}</span>
                        </div>
                      )}
                      {potency.created_at && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span>{new Date(potency.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Deskripsi</h3>
                    <p className="text-gray-700 leading-relaxed text-justify font-light">
                      {potency.description}
                    </p>
                  </div>

                  {/* Details */}
                  {potency.details && (
                    <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Informasi Lebih Lanjut</h3>
                      <div className="prose prose-sm max-w-none">
                        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-justify">
                          {potency.details}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Contact/Owner Info */}
                  {(potency.contact_person || potency.contact_phone) && (
                    <div className="border-t border-gray-100 pt-6">
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Kontak</h3>
                      <div className="space-y-3">
                        {potency.contact_person && (
                          <div className="flex items-start gap-3">
                            <User className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                            <div>
                              <p className="text-xs font-semibold text-gray-500 uppercase">Nama Kontak</p>
                              <p className="text-gray-900 font-medium">{potency.contact_person}</p>
                            </div>
                          </div>
                        )}
                        {potency.contact_phone && (
                          <div className="flex items-start gap-3">
                            <User className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                            <div>
                              <p className="text-xs font-semibold text-gray-500 uppercase">Nomor Telepon</p>
                              <a href={`tel:${potency.contact_phone}`} className="text-blue-600 font-medium hover:underline">
                                {potency.contact_phone}
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="border-t border-gray-100 pt-6 flex gap-3">
                    <button
                      onClick={onClose}
                      className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-xl transition-colors"
                    >
                      Tutup
                    </button>
                    <button className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors flex items-center gap-2">
                      <Share2 className="w-4 h-4" />
                      <span>Bagikan</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center">
                  <p className="text-gray-500">Data potensi tidak ditemukan</p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

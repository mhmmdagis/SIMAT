import { Calendar, MapPin, ChevronRight } from 'lucide-react'

export default function AgendaCard({ agenda, onDetailClick, featured = false }) {
  if (!agenda) return null

  const startDate = new Date(agenda.start_date)
  const endDate = agenda.end_date ? new Date(agenda.end_date) : null
  const createdDate = new Date(agenda.created_at || agenda.updated_at || new Date())
  
  const formatDateRange = () => {
    if (endDate && endDate > startDate) {
      return `${startDate.toLocaleDateString('id-ID', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      })} - ${endDate.toLocaleDateString('id-ID', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      })}`
    }
    return startDate.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    })
  }

  const formatTimeAgo = (date) => {
    const now = new Date()
    const seconds = Math.floor((now - date) / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days} hari yang lalu`
    if (hours > 0) return `${hours} jam yang lalu`
    if (minutes > 0) return `${minutes} menit yang lalu`
    return 'Baru saja'
  }

  if (featured) {
    return (
      <button
        onClick={() => onDetailClick?.(agenda)}
        className="group block w-full mb-8 text-left"
      >
        <div className="rounded-2xl overflow-hidden bg-white border border-slate-100 hover:shadow-xl transition-all duration-300 flex flex-col sm:flex-row h-auto sm:h-48">
          {/* Image */}
          <div className="w-full sm:w-2/5 aspect-video sm:aspect-auto overflow-hidden bg-slate-200 shrink-0 relative">
            <img
              src={agenda.thumbnail || 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800'}
              alt={agenda.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800'
              }}
            />
            <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Terbaru
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-red-600 transition-colors line-clamp-2 mb-2">
                {agenda.title}
              </h3>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar className="w-4 h-4 shrink-0 text-red-500" />
                  <span>{formatDateRange()}</span>
                </div>
                {agenda.location && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4 shrink-0 text-red-500" />
                    <span className="line-clamp-1">{agenda.location}</span>
                  </div>
                )}
              </div>
              <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                {agenda.description || 'Tidak ada deskripsi'}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-xs text-slate-400">
                {formatTimeAgo(createdDate)}
              </span>
              <span className="text-red-600 text-sm font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Baca Selengkapnya <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </button>
    )
  }

  return (
    <button
      onClick={() => onDetailClick?.(agenda)}
      className="group bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col hover:-translate-y-1 text-left cursor-pointer h-full"
    >
      {/* Image */}
      <div className="w-full aspect-video overflow-hidden relative bg-slate-200 shrink-0">
        <img
          src={agenda.thumbnail || 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800'}
          alt={agenda.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800'
          }}
        />
        <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
          Agenda
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h4 className="font-bold text-slate-800 text-sm sm:text-base group-hover:text-red-600 transition-colors line-clamp-2">
            {agenda.title}
          </h4>
          <div className="space-y-1 my-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Calendar className="w-3.5 h-3.5 shrink-0 text-red-500" />
              <span className="line-clamp-1">{formatDateRange()}</span>
            </div>
            {agenda.location && (
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-red-500" />
                <span className="line-clamp-1">{agenda.location}</span>
              </div>
            )}
          </div>
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-light mt-2">
            {agenda.description || 'Tidak ada deskripsi'}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-50 shrink-0">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            {formatTimeAgo(createdDate)}
          </span>
          <span className="text-red-600 text-xs font-bold flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
            Detail <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </button>
  )
}

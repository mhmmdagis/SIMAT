import { Link } from 'react-router-dom'
import { Eye, ArrowRight } from 'lucide-react'
import { formatNewsDateShort, newsExcerpt } from '../lib/newsUtils'
import { getRoutePath } from '../lib/tenant'

export default function NewsCard({ item, variant = 'list', textPrimaryClass = 'text-[#2196F3]' }) {
  const accent = 'bg-[#2196F3]'
  const textAccent = textPrimaryClass
  const thumbnail =
    item.thumbnail ||
    'https://images.unsplash.com/photo-1504711434966-e33886168f5c?auto=format&fit=crop&w=800&q=80'

  if (variant === 'featured') {
    return (
      <Link
        to={getRoutePath(`/news/${item.id}`)}
        className="group block w-full h-[280px] md:h-[340px] rounded-2xl overflow-hidden relative shadow-md"
      >
        <img
          src={thumbnail}
          alt={item.title}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
        <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-end">
          <span className={`inline-flex self-start px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide text-white ${accent} mb-3`}>
            Berita Utama
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-white leading-snug mb-2 line-clamp-2 font-serif">
            {item.title}
          </h2>
          <p className="text-xs text-gray-300 mb-2">{formatNewsDateShort(item.created_at)}</p>
          <p className="text-sm text-gray-200 line-clamp-2 max-w-2xl mb-4">
            {newsExcerpt(item.content, 160)}
          </p>
          <span className={`inline-flex items-center gap-2 self-start px-4 py-2 rounded-lg text-sm font-semibold text-white ${accent} group-hover:opacity-90 transition-opacity`}>
            Baca Selengkapnya
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </Link>
    )
  }

  if (variant === 'grid') {
    return (
      <Link
        to={getRoutePath(`/news/${item.id}`)}
        className={`group flex flex-col bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}
      >
        <div className="aspect-[16/10] overflow-hidden bg-gray-100">
          <img
            src={thumbnail}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <div className="p-4 flex flex-col flex-1">
          <p className="text-[11px] text-gray-400 font-medium mb-1.5">
            {formatNewsDateShort(item.created_at)}
          </p>
          <h3 className="font-bold text-gray-900 text-[15px] leading-snug mb-2 line-clamp-2 font-serif">
            {item.title}
          </h3>
          <p className="text-[12px] text-gray-500 line-clamp-3 leading-relaxed flex-1">
            {newsExcerpt(item.content, 100)}
          </p>
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
            <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${textAccent}`}>
              <Eye className="w-3.5 h-3.5" />
              {Number(item.visitor || 0).toLocaleString('id-ID')} dibaca
            </span>
            <span className={`text-[12px] font-semibold ${textAccent}`}>Selengkapnya →</span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link
      to={getRoutePath(`/news/${item.id}`)}
      className={`group flex gap-4 p-4 border border-gray-100 rounded-2xl hover:shadow-md transition-all bg-white hover:border-gray-200`}
    >
      <div className="w-[110px] h-[110px] md:w-[140px] md:h-[120px] shrink-0 rounded-xl overflow-hidden bg-gray-100">
        <img
          src={thumbnail}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="flex flex-col justify-center min-w-0 flex-1 py-0.5">
        <p className="text-[11px] text-gray-400 font-medium mb-1">{formatNewsDateShort(item.created_at)}</p>
        <h3 className="text-base md:text-lg font-bold text-gray-900 mb-1.5 line-clamp-2 font-serif">
          {item.title}
        </h3>
        <p className="text-[12px] md:text-[13px] text-gray-500 line-clamp-2 leading-relaxed mb-2">
          {newsExcerpt(item.content, 120)}
        </p>
        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${textAccent}`}>
          <Eye className="w-3.5 h-3.5" />
          {Number(item.visitor || 0).toLocaleString('id-ID')} kali dibaca
        </span>
      </div>
    </Link>
  )
}

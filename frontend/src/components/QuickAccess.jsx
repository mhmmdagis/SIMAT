import { Link } from 'react-router-dom'
import { Users, Package, HeartPulse } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { getRoutePath } from '../lib/tenant'

const cards = [
  {
    id: 'kependudukan',
    href: '/statistik?tab=kependudukan',
    title: 'Kependudukan',
    description: (
      <>
        Data jumlah dan sebaran
        <br />
        penduduk Kecamatan Cibeureum.
      </>
    ),
    icon: Users,
  },
  {
    id: 'bantuan-sosial',
    href: '/statistik?tab=bantuan-sosial&program=raskin',
    title: 'Bantuan Sosial',
    description: (
      <>
        Info penerima dan distribusi
        <br />
        bantuan sosial.
      </>
    ),
    icon: Package,
  },
  {
    id: 'kesehatan',
    href: '/statistik?tab=kesehatan&program=jamkesmas',
    title: 'Kesehatan',
    description: (
      <>
        Statistik layanan dan fasilitas
        <br />
        kesehatan warga.
      </>
    ),
    icon: HeartPulse,
  },
]

const QuickAccess = () => {
  const { themeDark } = useTheme()

  return (
    <div className="relative z-30 flex flex-col items-center -mt-8 md:-mt-12 pb-12 px-4">
      {/* Label "Aksi Cepat" */}
      <p className="text-white/80 text-xs font-semibold tracking-widest uppercase mb-3 drop-shadow">
        Aksi Cepat
      </p>

      <div
        className={`quick-access-bar rounded-[32px] p-2 flex flex-col md:flex-row shadow-xl w-full max-w-4xl ${
          themeDark ? '' : 'bg-white'
        }`}
      >
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.id}
              to={getRoutePath(card.href)}
              className="quick-access-card flex-1 flex items-center gap-3 p-3 md:p-4 rounded-[24px] cursor-pointer border border-transparent hover:border-[#2196F3] transition-all group"
            >
              <div className="quick-access-icon w-10 h-10 rounded-xl flex items-center justify-center text-blue-500 bg-white border border-gray-100 shadow-sm shrink-0 group-hover:scale-110 transition-transform">
                <Icon className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="font-bold text-gray-800 text-[13px] md:text-sm mb-0.5">{card.title}</h3>
                <p className="text-[11px] text-gray-500 leading-tight">{card.description}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export default QuickAccess

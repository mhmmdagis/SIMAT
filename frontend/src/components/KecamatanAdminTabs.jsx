import { Link, useLocation } from 'react-router-dom'
import { FileText, Newspaper, Leaf, Building2, Info } from 'lucide-react'

const TAB_ITEMS = [
  { to: '/kecamatan', label: 'Rekap & Feed Desa', icon: FileText },
  { to: '/kecamatan/news', label: 'Kelola Berita Desa', icon: Newspaper },
  { to: '/kecamatan/potencies', label: 'Kelola Potensi Desa', icon: Leaf },
  { to: '/kecamatan/infrastructures', label: 'Kelola Sarana Desa', icon: Building2 },
  { to: '/kecamatan/profile', label: 'Kelola Profil Kecamatan', icon: Info },
]

export default function KecamatanAdminTabs() {
  const location = useLocation()
  const path = location.pathname

  return (
    <div className="flex border-b border-gray-200 mb-8 overflow-x-auto pb-px gap-2">
      {TAB_ITEMS.map((tab) => {
        const isActive = path === tab.to || (tab.to !== '/kecamatan' && path.startsWith(tab.to))
        const Icon = tab.icon

        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium whitespace-nowrap transition-all ${isActive ? 'text-[#2196F3] border-b-2 border-[#2196F3]' : 'text-gray-500 hover:text-gray-900 border-b-2 border-transparent'}`}
          >
            <Icon className="w-4 h-4" />
            {tab.label}
          </Link>
        )
      })}
    </div>
  )
}

import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, ClipboardList, BarChart3, Scale, Lock } from 'lucide-react'
import { cn } from '../../utils/cn'
import { useAuthStore } from '../../stores/authStore'

const adminItems = [
  { to: '/', icon: LayoutDashboard, label: 'ÖLÇÜM', end: true },
  { to: '/products', icon: Package, label: 'ÜRÜNLER', end: false },
  { to: '/history', icon: ClipboardList, label: 'GEÇMİŞ', end: false },
  { to: '/reports', icon: BarChart3, label: 'RAPORLAR', end: false }
]

export function Sidebar() {
  const { lock } = useAuthStore()
  const navigate = useNavigate()

  const handleLock = () => {
    lock()
    navigate('/')
  }

  return (
    <aside className="flex h-full w-[220px] flex-shrink-0 flex-col border-r-2 border-[#333] bg-[#141414]">
      {/* Logo */}
      <div className="flex h-20 items-center gap-3 border-b-2 border-[#333] px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
          <Scale className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="text-base font-black leading-tight text-white">LEVHA</p>
          <p className="text-base font-black leading-tight text-blue-400">KONTROL</p>
          <p className="text-[10px] font-medium text-[#777] mt-0.5">Talia Plastik</p>
        </div>
      </div>

      {/* Navigasyon */}
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {adminItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex h-[72px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl transition-colors duration-150',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-[#888] hover:bg-[#2a2a2a] hover:text-white'
              )
            }
          >
            <Icon className="h-6 w-6 flex-shrink-0" />
            <span className="text-xs font-black tracking-widest">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Alt kısım: Kilitle */}
      <div className="border-t-2 border-[#333] p-3 space-y-2">
        <button
          onClick={handleLock}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2a2a2a] py-3 text-xs font-black uppercase tracking-widest text-[#aaa] transition-colors hover:bg-[#383838] hover:text-white"
        >
          <Lock className="h-4 w-4" />
          KİLİTLE
        </button>
        <p className="text-center text-[9px] font-medium text-[#444]">v1.0.0</p>
      </div>
    </aside>
  )
}

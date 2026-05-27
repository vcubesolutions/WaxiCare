import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Baby, Bell, Settings, LogOut,
  Syringe, X, ChevronRight
} from 'lucide-react'
import toast from 'react-hot-toast'

const NAV = [
  { to: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard' },
  { to: '/register-baby', icon: <Baby className="w-5 h-5" />, label: 'Add Baby' },
  { to: '/reminders', icon: <Bell className="w-5 h-5" />, label: 'Reminders', soon: true },
  { to: '/settings', icon: <Settings className="w-5 h-5" />, label: 'Settings', soon: true },
]

export default function Sidebar({ open, onClose }) {
  const { pathname } = useLocation()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out successfully')
    navigate('/')
  }

  const displayName = typeof user?.user_metadata?.full_name === 'string'
    ? user.user_metadata.full_name
    : (user?.email || 'U')
  const initials = displayName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-100 z-40 flex flex-col
        transition-transform duration-300 ease-in-out
        ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100 flex-shrink-0">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Syringe className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-800">Waxi<span className="text-blue-600">Care</span></span>
          </Link>
          <button onClick={onClose} className="lg:hidden p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV.map(item => {
            const active = pathname === item.to
            return (
              <div key={item.to} className="relative">
                {item.soon ? (
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 cursor-not-allowed select-none">
                    {item.icon}
                    <span className="text-sm font-medium flex-1">{item.label}</span>
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded-md">SOON</span>
                  </div>
                ) : (
                  <Link
                    to={item.to}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium
                      ${active
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                  >
                    {item.icon}
                    <span className="flex-1">{item.label}</span>
                    {active && <ChevronRight className="w-4 h-4 opacity-70" />}
                  </Link>
                )}
              </div>
            )
          })}
        </nav>

        {/* User section */}
        <div className="flex-shrink-0 border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl mb-2">
            <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">
                {displayName !== user?.email ? displayName : 'User'}
              </p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBabies } from '../hooks/useBabies'
import Sidebar from '../components/Sidebar'
import SupabaseBanner from '../components/SupabaseBanner'
import {
  Baby, Syringe, CheckCircle2, Bell, Plus, Menu,
  Phone, Mail, MessageCircle, Calendar, RefreshCw, Search, Trash2, ClipboardList
} from 'lucide-react'
import toast from 'react-hot-toast'

// Vaccination schedule from birth (weeks offset)
const VAX_SCHEDULE = [
  { name: 'BCG', weeks: 0 },
  { name: 'OPV (Birth)', weeks: 0 },
  { name: 'Hepatitis B (Birth)', weeks: 0 },
  { name: 'DPT (1st)', weeks: 6 },
  { name: 'OPV (1st)', weeks: 6 },
  { name: 'IPV (1st)', weeks: 6 },
  { name: 'Hib (1st)', weeks: 6 },
  { name: 'Hepatitis B (2nd)', weeks: 6 },
  { name: 'Rotavirus (1st)', weeks: 6 },
  { name: 'PCV (1st)', weeks: 6 },
  { name: 'DPT (2nd)', weeks: 10 },
  { name: 'OPV (2nd)', weeks: 10 },
  { name: 'IPV (2nd)', weeks: 10 },
  { name: 'Hib (2nd)', weeks: 10 },
  { name: 'Rotavirus (2nd)', weeks: 10 },
  { name: 'DPT (3rd)', weeks: 14 },
  { name: 'OPV (3rd)', weeks: 14 },
  { name: 'Hib (3rd)', weeks: 14 },
  { name: 'Hepatitis B (3rd)', weeks: 14 },
  { name: 'PCV (2nd)', weeks: 14 },
  { name: 'Influenza (1st)', weeks: 24 },
  { name: 'Influenza (2nd)', weeks: 28 },
  { name: 'MMR (1st)', weeks: 52 },
  { name: 'Varicella (1st)', weeks: 52 },
  { name: 'Hepatitis A (1st)', weeks: 52 },
]

function getVaccineStats(babies) {
  const today = new Date()
  let upcoming = 0, completed = 0, pending = 0

  babies.forEach(baby => {
    const dob = new Date(baby.dob)
    VAX_SCHEDULE.forEach(v => {
      const due = new Date(dob)
      due.setDate(due.getDate() + v.weeks * 7)
      const diffDays = Math.floor((due - today) / (1000 * 60 * 60 * 24))
      if (diffDays < -1) completed++
      else if (diffDays <= 14) upcoming++
      else pending++
    })
  })

  return { upcoming, completed, pending }
}

function StatCard({ icon, label, value, color, bgColor }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 ${bgColor} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <div className={color}>{icon}</div>
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-extrabold text-slate-800">{value}</p>
      </div>
    </div>
  )
}

function BabyCard({ baby, onDelete }) {
  const age = () => {
    const dob = new Date(baby.dob)
    const today = new Date()
    const months = (today.getFullYear() - dob.getFullYear()) * 12 + (today.getMonth() - dob.getMonth())
    if (months < 1) return 'Newborn'
    if (months < 12) return `${months} month${months > 1 ? 's' : ''} old`
    const years = Math.floor(months / 12)
    return `${years} year${years > 1 ? 's' : ''} old`
  }

  const nextVax = () => {
    const dob = new Date(baby.dob)
    const today = new Date()
    const upcoming = VAX_SCHEDULE
      .map(v => {
        const due = new Date(dob)
        due.setDate(due.getDate() + v.weeks * 7)
        return { ...v, due }
      })
      .filter(v => v.due >= today)
      .sort((a, b) => a.due - b.due)[0]

    if (!upcoming) return null
    const diff = Math.floor((upcoming.due - today) / (1000 * 60 * 60 * 24))
    return { name: upcoming.name, diff }
  }

  const next = nextVax()
  const initials = baby.baby_name.slice(0, 2).toUpperCase()

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5 hover:shadow-soft transition-shadow group">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white text-sm font-bold">{initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-800 truncate">{baby.baby_name}</h3>
          <p className="text-xs text-slate-400">{age()} · Born {new Date(baby.dob).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {next && (
            <span className={`text-xs font-semibold px-2 py-1 rounded-full
              ${next.diff <= 3 ? 'bg-red-100 text-red-600' : next.diff <= 14 ? 'bg-orange-100 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
              {next.diff === 0 ? 'Today' : next.diff < 0 ? 'Overdue' : `${next.diff}d`}
            </span>
          )}
          <button
            onClick={() => onDelete(baby.id, baby.baby_name)}
            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
            title="Remove baby"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-50 space-y-1.5">
        {baby.mobile && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate">{baby.mobile}</span>
          </div>
        )}
        {baby.whatsapp && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <MessageCircle className="w-3.5 h-3.5 text-green-500" />
            <span className="truncate">{baby.whatsapp}</span>
          </div>
        )}
        {baby.email && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Mail className="w-3.5 h-3.5 text-blue-400" />
            <span className="truncate">{baby.email}</span>
          </div>
        )}
      </div>

      {next && (
        <div className="mt-3 p-3 bg-blue-50 rounded-xl">
          <p className="text-xs font-semibold text-blue-700">
            <Calendar className="w-3 h-3 inline mr-1" />
            Next: {next.name}
            {next.diff === 0 ? ' — Today!' : ` in ${next.diff} day${next.diff !== 1 ? 's' : ''}`}
          </p>
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-slate-50 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-400 truncate">Parent: {baby.parent_name}</span>
        <Link
          to={`/baby/${baby.id}/schedule`}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-semibold rounded-lg hover:bg-blue-100 transition-colors flex-shrink-0"
          onClick={e => e.stopPropagation()}
        >
          <ClipboardList className="w-3.5 h-3.5" /> View Schedule
        </Link>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { babies, loading, error, reload, removeBaby } = useBabies()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')

  // Show Supabase errors as toasts
  useEffect(() => {
    if (error) toast.error(error)
  }, [error])

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove ${name} from WaxiCare? This cannot be undone.`)) return
    const { error: err } = await removeBaby(id)
    if (!err) toast.success(`${name} removed.`)
  }

  const stats = getVaccineStats(babies)
  const filtered = babies.filter(b =>
    b.baby_name?.toLowerCase().includes(search.toLowerCase()) ||
    b.parent_name?.toLowerCase().includes(search.toLowerCase())
  )

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const fullName = user?.user_metadata?.full_name
  const name = (typeof fullName === 'string' ? fullName.split(' ')[0] : null)
    || user?.email?.split('@')[0]
    || 'there'

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <SupabaseBanner />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-100 px-4 sm:px-6 h-16 flex items-center gap-4 flex-shrink-0">
          <button
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-800 truncate">
              {greeting()}, {name} 👋
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">Here's your vaccination overview</p>
          </div>
          <button
            onClick={reload}
            className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            to="/register-baby"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Baby</span>
          </Link>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-6">
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={<Baby className="w-6 h-6" />}
              label="Total Babies"
              value={babies.length}
              color="text-blue-600"
              bgColor="bg-blue-50"
            />
            <StatCard
              icon={<Syringe className="w-6 h-6" />}
              label="Upcoming Vaccines"
              value={stats.upcoming}
              color="text-orange-600"
              bgColor="bg-orange-50"
            />
            <StatCard
              icon={<CheckCircle2 className="w-6 h-6" />}
              label="Completed"
              value={stats.completed}
              color="text-green-600"
              bgColor="bg-green-50"
            />
            <StatCard
              icon={<Bell className="w-6 h-6" />}
              label="Pending Reminders"
              value={stats.pending}
              color="text-purple-600"
              bgColor="bg-purple-50"
            />
          </div>

          {/* Babies section */}
          <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
            <h2 className="text-lg font-bold text-slate-800">
              Registered Babies {babies.length > 0 && <span className="text-slate-400 font-normal text-base">({babies.length})</span>}
            </h2>
            {babies.length > 0 && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search babies…"
                  className="pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 bg-white w-48 sm:w-56"
                />
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-slate-400 text-sm">Loading babies…</p>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
              {search ? (
                <>
                  <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <h3 className="font-semibold text-slate-600 mb-1">No results found</h3>
                  <p className="text-sm text-slate-400">Try a different name</p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Baby className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="font-bold text-slate-700 text-lg mb-2">No babies registered yet</h3>
                  <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">
                    Register your baby to start tracking their vaccination schedule and receive reminders.
                  </p>
                  <Link
                    to="/register-baby"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors text-sm"
                  >
                    <Plus className="w-4 h-4" /> Register First Baby
                  </Link>
                </>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map(baby => (
                <BabyCard key={baby.id} baby={baby} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

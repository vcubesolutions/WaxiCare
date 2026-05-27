import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Sidebar from '../components/Sidebar'
import {
  VAX_SCHEDULE, getDueDate, getVaccineStatus,
  fetchVaccineRecords, markVaccineDone, undoVaccineDone
} from '../services/vaccineService'
import {
  ArrowLeft, Menu, CheckCircle2, Clock, AlertTriangle,
  CalendarCheck, Syringe, Baby, RotateCcw, ChevronDown,
  ChevronUp, Info
} from 'lucide-react'
import toast from 'react-hot-toast'

// ── Status config ─────────────────────────────────────────────
const STATUS_CONFIG = {
  completed: {
    label: 'Done',
    icon: <CheckCircle2 className="w-4 h-4" />,
    badge: 'bg-green-100 text-green-700',
    row: 'bg-green-50/50 border-green-100',
    dot: 'bg-green-500',
  },
  overdue: {
    label: 'Overdue',
    icon: <AlertTriangle className="w-4 h-4" />,
    badge: 'bg-red-100 text-red-600',
    row: 'bg-red-50/40 border-red-100',
    dot: 'bg-red-500',
  },
  due_today: {
    label: 'Due Today',
    icon: <CalendarCheck className="w-4 h-4" />,
    badge: 'bg-orange-100 text-orange-600',
    row: 'bg-orange-50/40 border-orange-100',
    dot: 'bg-orange-500',
  },
  due_soon: {
    label: 'Due Soon',
    icon: <Clock className="w-4 h-4" />,
    badge: 'bg-yellow-100 text-yellow-700',
    row: 'bg-yellow-50/30 border-yellow-100',
    dot: 'bg-yellow-500',
  },
  upcoming: {
    label: 'Upcoming',
    icon: <Clock className="w-4 h-4" />,
    badge: 'bg-slate-100 text-slate-500',
    row: 'bg-white border-slate-100',
    dot: 'bg-slate-300',
  },
}

// ── Mark Done Modal ───────────────────────────────────────────
function MarkDoneModal({ vaccine, baby, onConfirm, onClose }) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    await onConfirm(date, notes)
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-xl p-6 w-full max-w-md">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Mark as Done</h3>
            <p className="text-xs text-slate-400">{vaccine.name} · {baby?.baby_name}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Date vaccine was given
            </label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Notes <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Apollo Clinic, Dr. Sharma"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-slate-200 text-slate-600 font-semibold rounded-xl text-sm hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl text-sm hover:bg-green-700 disabled:opacity-60"
          >
            {loading ? 'Saving…' : 'Confirm Done ✓'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Vaccine Row ───────────────────────────────────────────────
function VaccineRow({ vaccine, dueDate, record, onMarkDone, onUndo }) {
  const [expanded, setExpanded] = useState(false)
  const status = getVaccineStatus(dueDate, record?.given_date)
  const cfg = STATUS_CONFIG[status]
  const today = new Date()
  const diffDays = Math.floor((new Date(dueDate) - today) / (1000 * 60 * 60 * 24))

  return (
    <div className={`border rounded-2xl overflow-hidden transition-all ${cfg.row}`}>
      <div
        className="flex items-center gap-3 p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Status dot */}
        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${cfg.dot}`} />

        {/* Vaccine name */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
            {vaccine.name}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Due: {new Date(dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            {status !== 'completed' && status !== 'upcoming' && diffDays >= 0 && (
              <span className="ml-1">· {diffDays === 0 ? 'Today!' : `${diffDays} day${diffDays !== 1 ? 's' : ''} left`}</span>
            )}
            {status === 'overdue' && (
              <span className="ml-1 text-red-500">· {Math.abs(diffDays)} day{Math.abs(diffDays) !== 1 ? 's' : ''} overdue</span>
            )}
          </p>
        </div>

        {/* Status badge */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.badge}`}>
          {cfg.icon} {cfg.label}
        </div>

        {/* Expand arrow */}
        <div className="text-slate-400 flex-shrink-0">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-slate-100">
          <div className="flex items-start gap-2 mb-3">
            <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-500">{vaccine.description}</p>
          </div>

          {status === 'completed' && record ? (
            <div className="flex items-center justify-between bg-green-50 rounded-xl p-3">
              <div>
                <p className="text-xs font-semibold text-green-700">
                  ✓ Given on {new Date(record.given_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                {record.notes && <p className="text-xs text-green-600 mt-0.5">{record.notes}</p>}
              </div>
              <button
                onClick={() => onUndo(vaccine)}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors ml-3"
              >
                <RotateCcw className="w-3 h-3" /> Undo
              </button>
            </div>
          ) : (
            <button
              onClick={() => onMarkDone(vaccine, dueDate)}
              className="w-full py-2.5 bg-green-600 text-white text-xs font-bold rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Done
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────
export default function BabySchedule() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [baby, setBaby] = useState(null)
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalVaccine, setModalVaccine] = useState(null)
  const [filter, setFilter] = useState('all') // all | upcoming | completed

  // Load baby + vaccine records
  const loadData = useCallback(async () => {
    setLoading(true)
    const [{ data: babyData }, { data: recordData }] = await Promise.all([
      supabase.from('babies').select('*').eq('id', id).single(),
      fetchVaccineRecords(id),
    ])
    setBaby(babyData)
    setRecords(recordData)
    setLoading(false)
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  // Build enriched schedule
  const schedule = baby
    ? VAX_SCHEDULE.map(v => {
        const dueDate = getDueDate(baby.dob, v.weeks)
        const record  = records.find(r => r.vaccine_name === v.name)
        const status  = getVaccineStatus(dueDate, record?.given_date)
        return { ...v, dueDate, record, status }
      })
    : []

  // Stats
  const stats = {
    total:     schedule.length,
    completed: schedule.filter(v => v.status === 'completed').length,
    overdue:   schedule.filter(v => v.status === 'overdue').length,
    upcoming:  schedule.filter(v => ['upcoming', 'due_soon', 'due_today'].includes(v.status)).length,
  }
  const progress = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  // Filtered list
  const filtered = schedule.filter(v => {
    if (filter === 'completed') return v.status === 'completed'
    if (filter === 'upcoming')  return v.status !== 'completed'
    return true
  })

  // Mark done handler
  const handleMarkDone = async (date, notes) => {
    const { vaccine, dueDate } = modalVaccine
    const { error } = await markVaccineDone(
      id, vaccine.name,
      new Date(dueDate).toISOString().split('T')[0],
      date, notes
    )
    if (error) {
      toast.error('Failed to save: ' + error.message)
    } else {
      toast.success(`${vaccine.name} marked as done! ✓`)
      setModalVaccine(null)
      loadData()
    }
  }

  // Undo handler
  const handleUndo = async (vaccine) => {
    if (!window.confirm(`Undo completion for ${vaccine.name}?`)) return
    const { error } = await undoVaccineDone(id, vaccine.name)
    if (error) {
      toast.error('Failed to undo: ' + error.message)
    } else {
      toast.success('Marked as pending')
      loadData()
    }
  }

  const age = () => {
    if (!baby) return ''
    const dob = new Date(baby.dob)
    const today = new Date()
    const months = (today.getFullYear() - dob.getFullYear()) * 12 + (today.getMonth() - dob.getMonth())
    if (months < 1) return 'Newborn'
    if (months < 12) return `${months} month${months !== 1 ? 's' : ''} old`
    const years = Math.floor(months / 12)
    return `${years} year${years !== 1 ? 's' : ''} old`
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-100 px-4 sm:px-6 h-16 flex items-center gap-4 flex-shrink-0">
          <button className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <button onClick={() => navigate('/dashboard')} className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-800 truncate">
              {baby ? `${baby.baby_name}'s Vaccine Schedule` : 'Vaccine Schedule'}
            </h1>
            {baby && <p className="text-xs text-slate-400 hidden sm:block">{age()} · {stats.completed}/{stats.total} vaccines completed</p>}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-6">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-slate-400 text-sm">Loading schedule…</p>
              </div>
            </div>
          ) : !baby ? (
            <div className="text-center py-20">
              <p className="text-slate-400">Baby not found.</p>
              <Link to="/dashboard" className="text-blue-600 text-sm font-semibold mt-2 inline-block">← Back to Dashboard</Link>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto">

              {/* Baby info card */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5 mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-lg font-bold">{baby.baby_name.slice(0, 2).toUpperCase()}</span>
                  </div>
                  <div className="flex-1">
                    <h2 className="font-bold text-slate-800 text-lg">{baby.baby_name}</h2>
                    <p className="text-sm text-slate-400">{age()} · Born {new Date(baby.dob).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p className="text-xs text-slate-400 mt-0.5">Parent: {baby.parent_name}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-2xl font-extrabold text-blue-600">{progress}%</p>
                    <p className="text-xs text-slate-400">complete</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-400 mt-1.5">
                    <span>{stats.completed} completed</span>
                    <span>{stats.total - stats.completed} remaining</span>
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { label: 'Completed', value: stats.completed, color: 'text-green-600', bg: 'bg-green-50' },
                  { label: 'Overdue',   value: stats.overdue,   color: 'text-red-600',   bg: 'bg-red-50' },
                  { label: 'Upcoming',  value: stats.upcoming,  color: 'text-blue-600',  bg: 'bg-blue-50' },
                ].map(s => (
                  <div key={s.label} className={`${s.bg} rounded-2xl p-3 text-center`}>
                    <p className={`text-xl font-extrabold ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-slate-500 font-medium">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Filter tabs */}
              <div className="flex gap-2 mb-5 bg-white p-1 rounded-xl border border-slate-100 shadow-card">
                {[
                  { key: 'all',       label: 'All Vaccines' },
                  { key: 'upcoming',  label: 'Pending' },
                  { key: 'completed', label: 'Completed' },
                ].map(f => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all
                      ${filter === f.key
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                      }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Vaccine list */}
              <div className="space-y-2.5">
                {filtered.length === 0 ? (
                  <div className="text-center py-10 text-slate-400">
                    <Syringe className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No vaccines in this category</p>
                  </div>
                ) : (
                  filtered.map(v => (
                    <VaccineRow
                      key={v.id}
                      vaccine={v}
                      dueDate={v.dueDate}
                      record={v.record}
                      onMarkDone={(vaccine, dueDate) => setModalVaccine({ vaccine, dueDate })}
                      onUndo={handleUndo}
                    />
                  ))
                )}
              </div>

              {/* Overdue alert */}
              {stats.overdue > 0 && (
                <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-red-700">
                      {stats.overdue} vaccine{stats.overdue !== 1 ? 's' : ''} overdue
                    </p>
                    <p className="text-xs text-red-500 mt-0.5">
                      Please contact your pediatrician and schedule these vaccinations as soon as possible.
                    </p>
                  </div>
                </div>
              )}

            </div>
          )}
        </main>
      </div>

      {/* Mark Done Modal */}
      {modalVaccine && (
        <MarkDoneModal
          vaccine={modalVaccine.vaccine}
          baby={baby}
          onConfirm={handleMarkDone}
          onClose={() => setModalVaccine(null)}
        />
      )}
    </div>
  )
}

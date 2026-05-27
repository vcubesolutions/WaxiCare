import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBabies } from '../hooks/useBabies'
import Sidebar from '../components/Sidebar'
import {
  User, Baby, Calendar, Phone, MessageCircle, Mail,
  Menu, ArrowLeft, CheckCircle, AlertCircle, Syringe
} from 'lucide-react'
import toast from 'react-hot-toast'

function Field({ label, icon, required, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {icon}
          </div>
        )}
        {children}
      </div>
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  )
}

export default function BabyRegistration() {
  const { user } = useAuth()
  const { addBaby } = useBabies()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [savedBaby, setSavedBaby] = useState(null)

  const [form, setForm] = useState({
    parent_name: '',
    baby_name: '',
    dob: '',
    mobile: '',
    whatsapp: '',
    email: '',
  })

  const handleChange = e => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    if (error) setError('')
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')

    // Validate DOB not in future
    if (new Date(form.dob) > new Date()) {
      setError('Date of birth cannot be in the future.')
      return
    }

    // Validate phone numbers (basic)
    const phoneRegex = /^[6-9]\d{9}$/
    if (!phoneRegex.test(form.mobile.replace(/\s/g, ''))) {
      setError('Please enter a valid 10-digit Indian mobile number.')
      return
    }

    setLoading(true)

    const { data, error: err } = await addBaby({
      parent_name: form.parent_name,
      baby_name:   form.baby_name,
      dob:         form.dob,
      mobile:      form.mobile,
      whatsapp:    form.whatsapp,
      email:       form.email,
    })

    setLoading(false)

    if (err) {
      setError(typeof err === 'string' ? err : err.message ?? 'Something went wrong. Please try again.')
    } else {
      setSavedBaby(data)
      setSuccess(true)
      toast.success(`${form.baby_name}'s profile created!`)
    }
  }

  const inputClass = (hasIcon = true) =>
    `w-full ${hasIcon ? 'pl-10' : 'px-4'} pr-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition-all bg-white`

  // Success screen
  if (success && savedBaby) {
    return (
      <div className="flex h-screen bg-slate-50 overflow-hidden">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex items-center justify-center px-4 py-12 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-card border border-slate-100 p-10 max-w-md w-full text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Baby registered! 🎉</h2>
            <p className="text-slate-500 text-sm mb-6">
              <strong>{savedBaby.baby_name}</strong>'s vaccination schedule has been created.
              We'll send reminders to {savedBaby.email || savedBaby.mobile}.
            </p>

            <div className="bg-slate-50 rounded-2xl p-4 mb-6 text-left space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Baby name</span>
                <span className="font-semibold text-slate-800">{savedBaby.baby_name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Date of birth</span>
                <span className="font-semibold text-slate-800">
                  {new Date(savedBaby.dob).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Parent</span>
                <span className="font-semibold text-slate-800">{savedBaby.parent_name}</span>
              </div>
            </div>

            <div className="flex gap-3 flex-col sm:flex-row">
              <button
                onClick={() => { setSuccess(false); setForm({ parent_name: '', baby_name: '', dob: '', mobile: '', whatsapp: '', email: '' }) }}
                className="flex-1 py-3 border border-slate-200 text-slate-700 font-semibold rounded-xl text-sm hover:bg-slate-50 transition-colors"
              >
                Add Another Baby
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl text-sm hover:bg-blue-700 transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-100 px-4 sm:px-6 h-16 flex items-center gap-4 flex-shrink-0">
          <button
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 flex-1">
            <Link to="/dashboard" className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-800">Register a Baby</h1>
              <p className="text-xs text-slate-400 hidden sm:block">Add your baby's details to start tracking</p>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-8">
          <div className="max-w-2xl mx-auto">
            {/* Info banner */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6 flex gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Syringe className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-blue-800">Automatic schedule generation</p>
                <p className="text-xs text-blue-600 mt-0.5">
                  WaxiCare will automatically build your baby's full vaccination schedule based on their date of birth,
                  following India's national immunisation programme.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-card border border-slate-100 overflow-hidden">
              {/* Section: Parent Info */}
              <div className="px-6 sm:px-8 pt-8 pb-6">
                <h2 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" /> Parent Details
                </h2>
                <p className="text-xs text-slate-400 mb-5">Information about the parent or guardian</p>

                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Parent / Guardian Name" icon={<User className="w-4 h-4" />} required>
                    <input
                      name="parent_name" type="text" required
                      value={form.parent_name} onChange={handleChange}
                      placeholder="e.g. Priya Sharma"
                      className={inputClass()}
                    />
                  </Field>

                  <Field label="Email Address" icon={<Mail className="w-4 h-4" />} required hint="Used to send vaccination reminders">
                    <input
                      name="email" type="email" required
                      value={form.email} onChange={handleChange}
                      placeholder="parent@example.com"
                      className={inputClass()}
                    />
                  </Field>
                </div>
              </div>

              <div className="mx-6 sm:mx-8 border-t border-slate-100" />

              {/* Section: Baby Info */}
              <div className="px-6 sm:px-8 py-6">
                <h2 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
                  <Baby className="w-4 h-4 text-pink-500" /> Baby Details
                </h2>
                <p className="text-xs text-slate-400 mb-5">Basic information about your newborn</p>

                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Baby's Name" icon={<Baby className="w-4 h-4" />} required>
                    <input
                      name="baby_name" type="text" required
                      value={form.baby_name} onChange={handleChange}
                      placeholder="e.g. Aarav"
                      className={inputClass()}
                    />
                  </Field>

                  <Field label="Date of Birth" icon={<Calendar className="w-4 h-4" />} required hint="Format: DD/MM/YYYY">
                    <input
                      name="dob" type="date" required
                      value={form.dob} onChange={handleChange}
                      max={new Date().toISOString().split('T')[0]}
                      className={inputClass()}
                    />
                  </Field>
                </div>
              </div>

              <div className="mx-6 sm:mx-8 border-t border-slate-100" />

              {/* Section: Contact */}
              <div className="px-6 sm:px-8 py-6">
                <h2 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-green-600" /> Contact & Reminders
                </h2>
                <p className="text-xs text-slate-400 mb-5">Phone numbers for SMS and WhatsApp reminders</p>

                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Mobile Number" icon={<Phone className="w-4 h-4" />} required hint="10-digit Indian mobile number">
                    <input
                      name="mobile" type="tel" required
                      value={form.mobile} onChange={handleChange}
                      placeholder="e.g. 9876543210"
                      maxLength={10}
                      className={inputClass()}
                    />
                  </Field>

                  <Field label="WhatsApp Number" icon={<MessageCircle className="w-4 h-4" />} hint="Leave blank to use mobile number">
                    <input
                      name="whatsapp" type="tel"
                      value={form.whatsapp} onChange={handleChange}
                      placeholder="e.g. 9876543210"
                      maxLength={10}
                      className={inputClass()}
                    />
                  </Field>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="mx-6 sm:mx-8 mb-4 flex items-start gap-2.5 p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {error}
                </div>
              )}

              {/* Actions */}
              <div className="px-6 sm:px-8 pb-8 flex gap-3 flex-col sm:flex-row">
                <Link
                  to="/dashboard"
                  className="flex-1 py-3.5 border border-slate-200 text-slate-600 font-semibold rounded-xl text-sm text-center hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </Link>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 py-3.5 bg-blue-600 text-white font-bold rounded-xl text-sm hover:bg-blue-700 transition-colors disabled:opacity-60 shadow-sm shadow-blue-200"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving…
                    </span>
                  ) : (
                    'Register Baby & Create Schedule'
                  )}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

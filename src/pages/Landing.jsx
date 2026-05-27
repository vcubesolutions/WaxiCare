import { Link } from 'react-router-dom'
import {
  ShieldCheck, Bell, MessageCircle, Mail, Baby, Calendar,
  CheckCircle, ArrowRight, Star, Menu, X, Syringe
} from 'lucide-react'
import { useState } from 'react'

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Reminders', href: '#reminders' },
]

function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Syringe className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-800">Waxi<span className="text-blue-600">Care</span></span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(l => (
            <a key={l.label} href={l.href} className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
              {l.label}
            </a>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Sign In</Link>
          <Link to="/signup" className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
            Get Started
          </Link>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2 rounded-lg text-slate-600" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 flex flex-col gap-4">
          {NAV_LINKS.map(l => (
            <a key={l.label} href={l.href} onClick={() => setOpen(false)}
              className="text-sm font-medium text-slate-700 hover:text-blue-600">
              {l.label}
            </a>
          ))}
          <hr className="border-slate-100" />
          <Link to="/login" className="text-sm font-medium text-slate-700">Sign In</Link>
          <Link to="/signup" className="px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl text-center">
            Get Started
          </Link>
        </div>
      )}
    </nav>
  )
}

const FEATURES = [
  {
    icon: <Bell className="w-6 h-6 text-blue-600" />,
    title: 'Smart Reminders',
    desc: 'Automated alerts before every scheduled vaccination so you\'re always prepared.',
    bg: 'bg-blue-50',
  },
  {
    icon: <MessageCircle className="w-6 h-6 text-green-600" />,
    title: 'WhatsApp Alerts',
    desc: 'Receive friendly reminders directly on WhatsApp — no app installation needed.',
    bg: 'bg-green-50',
  },
  {
    icon: <Mail className="w-6 h-6 text-purple-600" />,
    title: 'Email Notifications',
    desc: 'Detailed vaccination schedules and reminders delivered straight to your inbox.',
    bg: 'bg-purple-50',
  },
  {
    icon: <ShieldCheck className="w-6 h-6 text-teal-600" />,
    title: 'Complete Vaccine Tracking',
    desc: 'Track every dose your baby has received with a clear, organised health timeline.',
    bg: 'bg-teal-50',
  },
  {
    icon: <Baby className="w-6 h-6 text-pink-600" />,
    title: 'Multiple Babies',
    desc: 'Manage vaccination schedules for all your children in one convenient dashboard.',
    bg: 'bg-pink-50',
  },
  {
    icon: <Calendar className="w-6 h-6 text-orange-600" />,
    title: 'Schedule Overview',
    desc: 'Visual calendar view of upcoming and past vaccinations at a glance.',
    bg: 'bg-orange-50',
  },
]

const STEPS = [
  { num: '01', title: 'Register Your Baby', desc: 'Add your baby\'s name, date of birth, and contact details in under 2 minutes.' },
  { num: '02', title: 'We Build the Schedule', desc: 'WaxiCare automatically generates your baby\'s complete vaccination schedule.' },
  { num: '03', title: 'Receive Reminders', desc: 'Get timely WhatsApp & email alerts before every vaccination is due.' },
  { num: '04', title: 'Track Completion', desc: 'Mark vaccines as done and maintain a complete immunisation record.' },
]

const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'Mother of 2', text: 'WaxiCare helped me never miss a single vaccine for both my kids. The WhatsApp reminders are a lifesaver!', stars: 5 },
  { name: 'Rahul Mehta', role: 'First-time dad', text: 'As a new parent I was overwhelmed. WaxiCare made vaccine tracking so simple and stress-free.', stars: 5 },
  { name: 'Sneha Patel', role: 'Pediatric nurse', text: 'I recommend WaxiCare to all the parents at our clinic. It significantly improves vaccination compliance.', stars: 5 },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ── Hero ── */}
      <section className="pt-32 pb-20 px-4 sm:px-6 bg-gradient-to-br from-blue-50 via-white to-slate-50 relative overflow-hidden">
        {/* decorative blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full opacity-40 blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-100 rounded-full opacity-30 blur-3xl translate-y-1/2 -translate-x-1/3 pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-6">
            <ShieldCheck className="w-4 h-4" /> Trusted by 10,000+ parents across India
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
            Never Miss Your<br />
            <span className="text-blue-600">Child's Vaccination</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            WaxiCare automatically tracks your baby's immunisation schedule and sends
            smart reminders via <span className="text-green-600 font-semibold">WhatsApp</span> and{' '}
            <span className="text-blue-600 font-semibold">Email</span> — so you can focus on what matters most.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-200 text-base"
            >
              Get Started <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate-700 font-semibold rounded-2xl hover:bg-slate-50 border border-slate-200 transition-all text-base"
            >
              Sign In to Dashboard
            </Link>
          </div>

          {/* Social proof strip */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
            <div className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-green-500" /> Trusted by parents</div>
            <div className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-green-500" /> Easy setup in minutes</div>
            <div className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-green-500" /> WhatsApp + Email alerts</div>
          </div>
        </div>

        {/* Hero card mockup */}
        <div className="mt-16 max-w-3xl mx-auto relative z-10">
          <div className="bg-white rounded-3xl shadow-card border border-slate-100 p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Next Vaccination</p>
                <h3 className="text-xl font-bold text-slate-800 mt-0.5">Aarav's Pentavalent (3rd dose)</h3>
              </div>
              <span className="px-3 py-1 bg-orange-100 text-orange-600 text-xs font-bold rounded-full">Due in 3 days</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Total Babies', value: '2', color: 'bg-blue-50 text-blue-700' },
                { label: 'Completed', value: '14', color: 'bg-green-50 text-green-700' },
                { label: 'Upcoming', value: '3', color: 'bg-orange-50 text-orange-700' },
              ].map(s => (
                <div key={s.label} className={`${s.color} rounded-2xl p-4 text-center`}>
                  <div className="text-2xl font-extrabold">{s.value}</div>
                  <div className="text-xs font-medium mt-0.5 opacity-80">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-blue-600 text-sm font-semibold uppercase tracking-wider">Everything you need</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
              Powerful features for peace of mind
            </h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">
              WaxiCare is built specifically for Indian parents and follows the national immunisation schedule.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="rounded-2xl border border-slate-100 p-6 hover:shadow-card transition-shadow bg-white">
                <div className={`w-12 h-12 ${f.bg} rounded-xl flex items-center justify-center mb-4`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-1">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-blue-600 text-sm font-semibold uppercase tracking-wider">Simple process</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2">Up and running in minutes</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s, i) => (
              <div key={s.num} className="relative">
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-6 left-full w-full h-0.5 bg-blue-100 z-0" style={{ width: 'calc(100% - 2rem)', left: 'calc(50% + 1.5rem)' }} />
                )}
                <div className="bg-white rounded-2xl p-6 border border-slate-100 hover:shadow-card transition-shadow relative z-10">
                  <span className="text-3xl font-extrabold text-blue-100">{s.num}</span>
                  <h3 className="font-bold text-slate-800 mt-2 mb-1">{s.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WhatsApp & Email Reminders ── */}
      <section id="reminders" className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          {/* WhatsApp */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-8 border border-green-100">
            <div className="w-14 h-14 bg-green-500 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-green-200">
              <MessageCircle className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3">WhatsApp Reminders</h2>
            <p className="text-slate-600 leading-relaxed mb-5">
              Get vaccination alerts on the app you already use every day.
              WaxiCare sends a friendly WhatsApp message 3 days before, 1 day before,
              and on the day of each scheduled vaccination.
            </p>
            <ul className="space-y-2.5">
              {['Instant message delivery', 'Vaccination date & details', 'Clinic location suggestions', 'Easy opt-out anytime'].map(item => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-slate-700">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" /> {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Email */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-8 border border-blue-100">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-blue-200">
              <Mail className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3">Email Reminders</h2>
            <p className="text-slate-600 leading-relaxed mb-5">
              Receive beautifully formatted email digests with your baby's complete
              vaccination schedule. Perfect for sharing with your pediatrician or
              family members.
            </p>
            <ul className="space-y-2.5">
              {['Full schedule in every email', 'Vaccine info & importance', 'Printable PDF export', 'Secure & private'].map(item => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-slate-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Loved by parents everywhere</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-card">
                <div className="flex gap-1 mb-3">
                  {Array(t.stars).fill(0).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{t.name}</p>
                  <p className="text-slate-400 text-xs">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-20 px-4 sm:px-6 bg-gradient-to-br from-blue-600 to-blue-800">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Give your baby the best start in life
          </h2>
          <p className="text-blue-200 mb-8 text-lg">
            Join thousands of parents who trust WaxiCare to keep their children's immunisations on track.
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-10 py-4 bg-white text-blue-700 font-bold rounded-2xl hover:bg-blue-50 transition-colors shadow-xl text-base"
          >
            Create Your Account <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="text-blue-300 text-sm mt-4">Set up in 2 minutes · WhatsApp & Email reminders</p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <Syringe className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-white font-bold text-lg">Waxi<span className="text-blue-400">Care</span></span>
          </div>
          <p className="text-sm">© {new Date().getFullYear()} WaxiCare. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

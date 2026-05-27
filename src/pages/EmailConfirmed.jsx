import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CheckCircle2, Syringe, ArrowRight } from 'lucide-react'

/**
 * Post-signup confirmation landing page.
 *
 * Only renders the welcome message when the URL carries
 * ?from=signup — the Supabase email link puts that there.
 * Anyone navigating to /email-confirmed directly (refresh,
 * bookmark, back button after dismissing) gets redirected
 * to the right place instead of seeing the welcome again.
 */
export default function EmailConfirmed() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [confettiClass, setConfettiClass] = useState('')

  const fromSignup = searchParams.get('from') === 'signup'

  // If this isn't a fresh confirmation, send them where they belong
  useEffect(() => {
    if (loading) return
    if (!fromSignup) {
      navigate(user ? '/dashboard' : '/login', { replace: true })
    }
  }, [fromSignup, user, loading, navigate])

  // Strip ?from=signup from the URL once shown, so refresh/bookmark
  // won't replay the welcome
  useEffect(() => {
    if (fromSignup) {
      window.history.replaceState({}, '', '/email-confirmed')
    }
  }, [fromSignup])

  // Tiny micro-animation kick on mount
  useEffect(() => {
    const t = setTimeout(() => setConfettiClass('scale-100 opacity-100'), 50)
    return () => clearTimeout(t)
  }, [])

  if (loading || !fromSignup) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-emerald-50 px-4">
      <div
        className={`max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center transition-all duration-500 transform scale-95 opacity-0 ${confettiClass}`}
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
          <CheckCircle2 className="w-9 h-9 text-emerald-600" />
        </div>

        <div className="flex items-center justify-center gap-2 mb-2">
          <Syringe className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-semibold text-blue-600 tracking-wide">WaxiCare</span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          You're all set!
        </h1>

        <p className="text-slate-600 mb-6 leading-relaxed">
          {user ? (
            <>Thanks for confirming your email, <span className="font-medium text-slate-800">{user.email}</span>. Your account is ready.</>
          ) : (
            <>Thanks for confirming your email. You can sign in now to start tracking your baby's vaccinations.</>
          )}
        </p>

        {user ? (
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            Go to Dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <Link
            to="/login"
            className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            Sign In
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}

        <p className="text-xs text-slate-400 mt-6">
          Need help? Reply to the confirmation email and we'll get back to you.
        </p>
      </div>
    </div>
  )
}

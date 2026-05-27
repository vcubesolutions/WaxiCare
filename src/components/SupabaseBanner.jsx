import { AlertTriangle, X, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { useSupabaseHealth } from '../hooks/useSupabaseHealth'

export default function SupabaseBanner() {
  const { status, message } = useSupabaseHealth()
  const [dismissed, setDismissed] = useState(false)

  if (status === 'ok' || status === 'checking' || dismissed) return null

  const isMisconfig = status === 'misconfigured'

  return (
    <div className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4`}>
      <div className={`flex items-start gap-3 p-4 rounded-2xl shadow-soft border text-sm
        ${isMisconfig
          ? 'bg-amber-50 border-amber-200 text-amber-800'
          : 'bg-red-50 border-red-200 text-red-800'
        }`}
      >
        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold mb-0.5">
            {isMisconfig ? 'Supabase not configured' : 'Supabase unreachable'}
          </p>
          <p className="text-xs opacity-80">{message}</p>
          {isMisconfig && (
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold mt-1.5 underline underline-offset-2"
            >
              Open Supabase dashboard <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
        <button onClick={() => setDismissed(true)} className="opacity-60 hover:opacity-100 flex-shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

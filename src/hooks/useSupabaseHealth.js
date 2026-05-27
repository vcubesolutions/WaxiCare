/**
 * useSupabaseHealth.js
 * ─────────────────────────────────────────────────────────────
 * Lightweight hook that checks whether the Supabase connection
 * is working. Shows a banner in the UI if env vars are missing
 * or the project URL is unreachable.
 */

import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useSupabaseHealth() {
  const [status, setStatus] = useState('checking') // 'ok' | 'misconfigured' | 'unreachable'
  const [message, setMessage] = useState('')

  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY

    if (!url || url === 'https://placeholder.supabase.co' || !key || key === 'placeholder-key') {
      setStatus('misconfigured')
      setMessage('Supabase environment variables are not set. Copy .env.example to .env and fill in your project credentials.')
      return
    }

    // Lightweight ping — list babies with limit 0
    supabase
      .from('babies')
      .select('id', { count: 'exact', head: true })
      .limit(0)
      .then(({ error }) => {
        if (error && error.code !== 'PGRST116') {
          // PGRST116 = no rows, which is fine
          setStatus('unreachable')
          setMessage(`Cannot reach Supabase: ${error.message}`)
        } else {
          setStatus('ok')
          setMessage('')
        }
      })
  }, [])

  return { status, message }
}

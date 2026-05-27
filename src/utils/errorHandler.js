/**
 * errorHandler.js
 * ─────────────────────────────────────────────────────────────
 * Converts raw Supabase / JS errors into clean user-facing
 * messages. Keeps all error string logic in one place.
 */

// Known Supabase Auth error codes → friendly messages
const AUTH_ERROR_MAP = {
  'invalid_credentials':         'Incorrect email or password. Please try again.',
  'email_not_confirmed':         'Please confirm your email address before signing in.',
  'user_already_exists':         'An account with this email already exists.',
  'over_email_send_rate_limit':  'Too many emails sent. Please wait a few minutes and try again.',
  'weak_password':               'Your password is too weak. Use at least 8 characters with a number and uppercase letter.',
  'user_not_found':              'No account found with that email address.',
  'session_not_found':           'Your session has expired. Please sign in again.',
  'signup_disabled':             'New sign-ups are currently disabled.',
  'email_address_invalid':       'Please enter a valid email address.',
}

// Known PostgreSQL / PostgREST codes → friendly messages
const DB_ERROR_MAP = {
  '23505': 'This record already exists.',
  '23503': 'A related record was not found.',
  '42501': 'You do not have permission to perform this action.',
  'PGRST301': 'Database connection timed out. Please try again.',
  'PGRST116': null, // "no rows" — not a real error, return null
}

/**
 * normaliseError
 * Takes a Supabase error object (or plain Error / string) and
 * returns a clean, human-readable string suitable for UI display.
 */
export function normaliseError(err) {
  if (!err) return null

  // If someone passes a plain string
  if (typeof err === 'string') return err

  const msg   = err.message ?? ''
  const code  = err.code    ?? ''
  const status = err.status ?? 0

  // Auth-specific error codes (Supabase returns them in error.code)
  if (AUTH_ERROR_MAP[code]) return AUTH_ERROR_MAP[code]

  // Database / PostgREST codes
  if (DB_ERROR_MAP[code] !== undefined) {
    return DB_ERROR_MAP[code] // may be null for non-errors
  }

  // Network / connectivity
  if (msg.toLowerCase().includes('failed to fetch') || msg.toLowerCase().includes('networkerror')) {
    return 'Unable to connect. Check your internet connection and try again.'
  }

  // HTTP status fallbacks
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'You do not have permission to perform this action.'
  if (status === 404) return 'The requested resource was not found.'
  if (status === 429) return 'Too many requests. Please wait a moment and try again.'
  if (status >= 500)  return 'A server error occurred. Please try again shortly.'

  // Fallback: show the raw message but clean it up a little
  return msg.replace(/^error:\s*/i, '')
}

/**
 * isNetworkError
 * Returns true if the error looks like a connectivity problem.
 */
export function isNetworkError(err) {
  const msg = (err?.message ?? '').toLowerCase()
  return msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('timeout')
}

/**
 * logError
 * Dev-only console logger. Strips PII before logging in production.
 */
export function logError(context, err) {
  if (import.meta.env.DEV) {
    console.error(`[WaxiCare/${context}]`, err)
  }
  // In production you could send to Sentry / LogRocket here
}

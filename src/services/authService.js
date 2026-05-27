/**
 * authService.js
 * ─────────────────────────────────────────────────────────────
 * Thin wrapper around Supabase Auth.
 * All methods return { data, error } so callers handle results
 * uniformly without try/catch boilerplate.
 */

import { supabase } from '../lib/supabase'

// ── Sign Up ────────────────────────────────────────────────────
export async function signUp({ email, password, fullName }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${window.location.origin}/email-confirmed?from=signup`,
    },
  })
  return { data, error }
}

// ── Sign In (email + password) ─────────────────────────────────
export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  return { data, error }
}

// ── Google OAuth ───────────────────────────────────────────────
export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/dashboard`,
      queryParams: { access_type: 'offline', prompt: 'consent' },
    },
  })
  return { data, error }
}

// ── Sign Out ───────────────────────────────────────────────────
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

// ── Send password reset email ──────────────────────────────────
export async function sendPasswordReset(email) {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  return { data, error }
}

// ── Update password (after reset redirect) ────────────────────
export async function updatePassword(newPassword) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  })
  return { data, error }
}

// ── Get current session ────────────────────────────────────────
export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession()
  return { session, error }
}

// ── Get current user ───────────────────────────────────────────
export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  return { user, error }
}

// ── Subscribe to auth state changes ───────────────────────────
// Returns the unsubscribe function. Call it in useEffect cleanup.
export function onAuthStateChange(callback) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(callback)
  return () => subscription.unsubscribe()
}

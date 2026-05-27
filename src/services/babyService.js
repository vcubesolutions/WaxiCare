/**
 * babyService.js
 * ─────────────────────────────────────────────────────────────
 * All CRUD operations for the `babies` table.
 * Row-Level Security in Supabase ensures users can only
 * access their own rows — but we always pass user_id in
 * write operations as an extra safety layer.
 */

import { supabase } from '../lib/supabase'

// ── Fetch all babies for the current user ─────────────────────
export async function fetchBabies(userId) {
  const { data, error } = await supabase
    .from('babies')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  return { data: data ?? [], error }
}

// ── Fetch a single baby by ID ──────────────────────────────────
export async function fetchBabyById(id) {
  const { data, error } = await supabase
    .from('babies')
    .select('*')
    .eq('id', id)
    .single()

  return { data, error }
}

// ── Create a new baby record ───────────────────────────────────
export async function createBaby(userId, payload) {
  const { parent_name, baby_name, dob, mobile, whatsapp, email } = payload

  // Validate required fields before hitting the DB
  const missing = []
  if (!parent_name?.trim()) missing.push('parent_name')
  if (!baby_name?.trim())   missing.push('baby_name')
  if (!dob)                 missing.push('dob')
  if (!mobile?.trim())      missing.push('mobile')
  if (missing.length > 0) {
    return {
      data: null,
      error: { message: `Missing required fields: ${missing.join(', ')}` },
    }
  }

  const { data, error } = await supabase
    .from('babies')
    .insert([{
      user_id:     userId,
      parent_name: parent_name.trim(),
      baby_name:   baby_name.trim(),
      dob,
      mobile:      mobile.trim(),
      whatsapp:    (whatsapp?.trim() || mobile.trim()),
      email:       email?.trim() ?? null,
    }])
    .select()
    .single()

  return { data, error }
}

// ── Update a baby record ───────────────────────────────────────
export async function updateBaby(id, updates) {
  const { data, error } = await supabase
    .from('babies')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  return { data, error }
}

// ── Delete a baby record ───────────────────────────────────────
export async function deleteBaby(id) {
  const { error } = await supabase
    .from('babies')
    .delete()
    .eq('id', id)

  return { error }
}

// ── Count babies for the current user ─────────────────────────
export async function countBabies(userId) {
  const { count, error } = await supabase
    .from('babies')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)

  return { count: count ?? 0, error }
}

// ── Subscribe to real-time changes on babies ──────────────────
// Calls `callback` whenever a row is inserted, updated, or deleted.
// Returns the channel — call channel.unsubscribe() to clean up.
export function subscribeToBabies(userId, callback) {
  const channel = supabase
    .channel(`babies:user_id=eq.${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',        // INSERT | UPDATE | DELETE
        schema: 'public',
        table: 'babies',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe()

  return channel
}

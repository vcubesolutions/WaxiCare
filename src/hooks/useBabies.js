/**
 * useBabies.js
 * ─────────────────────────────────────────────────────────────
 * Custom hook that manages the full babies data lifecycle:
 *   • Initial fetch on mount
 *   • Real-time Supabase subscription for live updates
 *   • create / remove helpers that optimistically update state
 *   • Unified loading + error state
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  fetchBabies,
  createBaby,
  deleteBaby,
  subscribeToBabies,
} from '../services/babyService'
import { normaliseError } from '../utils/errorHandler'

export function useBabies() {
  const { user } = useAuth()
  const [babies, setBabies]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const channelRef = useRef(null)

  // ── Load all babies ────────────────────────────────────────
  const load = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    setError(null)

    const { data, error: err } = await fetchBabies(user.id)
    if (err) {
      setError(normaliseError(err))
    } else {
      setBabies(data)
    }
    setLoading(false)
  }, [user?.id])

  // ── Real-time subscription ─────────────────────────────────
  useEffect(() => {
    if (!user?.id) return

    load()

    // Subscribe to postgres_changes on babies table
    channelRef.current = subscribeToBabies(user.id, (payload) => {
      const { eventType, new: newRow, old: oldRow } = payload

      setBabies(prev => {
        switch (eventType) {
          case 'INSERT':
            // Avoid duplicate if our optimistic update already added it
            if (prev.find(b => b.id === newRow.id)) return prev
            return [newRow, ...prev]

          case 'UPDATE':
            return prev.map(b => b.id === newRow.id ? newRow : b)

          case 'DELETE':
            return prev.filter(b => b.id !== oldRow.id)

          default:
            return prev
        }
      })
    })

    return () => {
      channelRef.current?.unsubscribe()
    }
  }, [user?.id, load])

  // ── Add a new baby ─────────────────────────────────────────
  const addBaby = useCallback(async (formData) => {
    if (!user?.id) return { error: 'Not authenticated' }

    const { data, error: err } = await createBaby(user.id, formData)
    if (err) {
      const msg = normaliseError(err)
      setError(msg)
      return { data: null, error: msg }
    }

    // Optimistic update — real-time will also fire but deduplication handles it
    setBabies(prev => [data, ...prev])
    return { data, error: null }
  }, [user?.id])

  // ── Remove a baby ──────────────────────────────────────────
  const removeBaby = useCallback(async (id) => {
    if (!user?.id) return { error: 'Not authenticated' }

    // Optimistic removal
    setBabies(prev => prev.filter(b => b.id !== id))

    const { error: err } = await deleteBaby(id)
    if (err) {
      // Roll back optimistic removal
      load()
      const msg = normaliseError(err)
      setError(msg)
      return { error: msg }
    }
    return { error: null }
  }, [user?.id, load])

  // ── Clear any error ────────────────────────────────────────
  const clearError = useCallback(() => setError(null), [])

  return {
    babies,
    loading,
    error,
    reload: load,
    addBaby,
    removeBaby,
    clearError,
  }
}

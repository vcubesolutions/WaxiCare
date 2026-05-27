/**
 * vaccineService.js
 * ─────────────────────────────────────────────────────────────
 * CRUD operations for the `vaccine_records` table.
 * Also exports the master VAX_SCHEDULE used across the app.
 */

import { supabase } from '../lib/supabase'

// ── Master vaccination schedule (India NIP) ───────────────────
// weeks = offset from date of birth
export const VAX_SCHEDULE = [
  { id: 'bcg',        name: 'BCG',                     weeks: 0,   description: 'Tuberculosis protection' },
  { id: 'opv0',       name: 'OPV (Birth dose)',         weeks: 0,   description: 'Oral Polio Vaccine – birth dose' },
  { id: 'hepb0',      name: 'Hepatitis B (Birth)',      weeks: 0,   description: 'Hepatitis B – birth dose' },
  { id: 'dpt1',       name: 'DPT (1st dose)',           weeks: 6,   description: 'Diphtheria, Pertussis, Tetanus' },
  { id: 'opv1',       name: 'OPV (1st dose)',           weeks: 6,   description: 'Oral Polio Vaccine – 1st dose' },
  { id: 'ipv1',       name: 'IPV (1st dose)',           weeks: 6,   description: 'Inactivated Polio Vaccine' },
  { id: 'hib1',       name: 'Hib (1st dose)',           weeks: 6,   description: 'Haemophilus influenzae type b' },
  { id: 'hepb1',      name: 'Hepatitis B (2nd dose)',   weeks: 6,   description: 'Hepatitis B – 2nd dose' },
  { id: 'rota1',      name: 'Rotavirus (1st dose)',     weeks: 6,   description: 'Rotavirus diarrhoea protection' },
  { id: 'pcv1',       name: 'PCV (1st dose)',           weeks: 6,   description: 'Pneumococcal Conjugate Vaccine' },
  { id: 'dpt2',       name: 'DPT (2nd dose)',           weeks: 10,  description: 'Diphtheria, Pertussis, Tetanus' },
  { id: 'opv2',       name: 'OPV (2nd dose)',           weeks: 10,  description: 'Oral Polio Vaccine – 2nd dose' },
  { id: 'ipv2',       name: 'IPV (2nd dose)',           weeks: 10,  description: 'Inactivated Polio Vaccine' },
  { id: 'hib2',       name: 'Hib (2nd dose)',           weeks: 10,  description: 'Haemophilus influenzae type b' },
  { id: 'rota2',      name: 'Rotavirus (2nd dose)',     weeks: 10,  description: 'Rotavirus diarrhoea protection' },
  { id: 'dpt3',       name: 'DPT (3rd dose)',           weeks: 14,  description: 'Diphtheria, Pertussis, Tetanus' },
  { id: 'opv3',       name: 'OPV (3rd dose)',           weeks: 14,  description: 'Oral Polio Vaccine – 3rd dose' },
  { id: 'hib3',       name: 'Hib (3rd dose)',           weeks: 14,  description: 'Haemophilus influenzae type b' },
  { id: 'hepb2',      name: 'Hepatitis B (3rd dose)',   weeks: 14,  description: 'Hepatitis B – 3rd dose' },
  { id: 'pcv2',       name: 'PCV (2nd dose)',           weeks: 14,  description: 'Pneumococcal Conjugate Vaccine' },
  { id: 'influ1',     name: 'Influenza (1st dose)',     weeks: 24,  description: 'Flu vaccine – 1st dose' },
  { id: 'influ2',     name: 'Influenza (2nd dose)',     weeks: 28,  description: 'Flu vaccine – 2nd dose' },
  { id: 'mmr1',       name: 'MMR (1st dose)',           weeks: 52,  description: 'Measles, Mumps, Rubella' },
  { id: 'varicella1', name: 'Varicella (1st dose)',     weeks: 52,  description: 'Chickenpox vaccine' },
  { id: 'hepa1',      name: 'Hepatitis A (1st dose)',   weeks: 52,  description: 'Hepatitis A – 1st dose' },
]

// Helper — compute due date for a vaccine given baby DOB
export function getDueDate(dob, weeks) {
  const date = new Date(dob)
  date.setDate(date.getDate() + weeks * 7)
  return date
}

// Helper — compute status from due date and given_date
export function getVaccineStatus(dueDate, givenDate) {
  if (givenDate) return 'completed'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  const diffDays = Math.floor((due - today) / (1000 * 60 * 60 * 24))
  if (diffDays < 0)  return 'overdue'
  if (diffDays === 0) return 'due_today'
  if (diffDays <= 7) return 'due_soon'
  return 'upcoming'
}

// ── Fetch all vaccine records for a baby ──────────────────────
export async function fetchVaccineRecords(babyId) {
  const { data, error } = await supabase
    .from('vaccine_records')
    .select('*')
    .eq('baby_id', babyId)
    .order('due_date', { ascending: true })

  return { data: data ?? [], error }
}

// ── Mark a vaccine as completed ───────────────────────────────
export async function markVaccineDone(babyId, vaccineName, dueDate, givenDate = new Date().toISOString().split('T')[0], notes = '') {
  // Upsert — insert or update if already exists
  const { data, error } = await supabase
    .from('vaccine_records')
    .upsert({
      baby_id:      babyId,
      vaccine_name: vaccineName,
      due_date:     dueDate,
      given_date:   givenDate,
      status:       'completed',
      notes,
    }, {
      onConflict: 'baby_id,vaccine_name',
    })
    .select()
    .single()

  return { data, error }
}

// ── Mark a vaccine as missed ──────────────────────────────────
export async function markVaccineMissed(babyId, vaccineName, dueDate) {
  const { data, error } = await supabase
    .from('vaccine_records')
    .upsert({
      baby_id:      babyId,
      vaccine_name: vaccineName,
      due_date:     dueDate,
      status:       'missed',
    }, {
      onConflict: 'baby_id,vaccine_name',
    })
    .select()
    .single()

  return { data, error }
}

// ── Undo a completion (reset to pending) ──────────────────────
export async function undoVaccineDone(babyId, vaccineName) {
  const { error } = await supabase
    .from('vaccine_records')
    .delete()
    .eq('baby_id', babyId)
    .eq('vaccine_name', vaccineName)

  return { error }
}

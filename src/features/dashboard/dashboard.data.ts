// Server-only data for the dashboard overview.
import 'server-only'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { chatKennzahlen } from '@/features/chats/chats.data'
import { eigenesProfil } from '@/features/profil/profil.data'
import { istVollstaendig } from '@/features/profil/profil.rules'
import type { Kennzahlen } from './dashboard.rules'

export type ProfilUebersicht = { vorname: string | null; vollstaendig: boolean }

/** AC-1, AC-6: first name and completeness from the own profile (PROJ-4), read under RLS. */
export async function profilUebersicht(): Promise<ProfilUebersicht> {
  const nutzer = await angemeldeterNutzer()
  const profil = nutzer ? await eigenesProfil(nutzer.id) : null
  return { vorname: profil?.vorname ?? null, vollstaendig: profil ? istVollstaendig(profil) : false }
}

// The numbers are real since PROJ-7 (active = a message in the last 30 days).
export async function kennzahlen(): Promise<{ werte: Kennzahlen; demo: boolean }> {
  return { werte: await chatKennzahlen(), demo: false }
}

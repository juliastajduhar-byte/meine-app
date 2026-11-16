// Server-only data for the dashboard overview.
import 'server-only'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { chatKennzahlen } from '@/features/chats/chats.data'
import { eigenesProfil } from '@/features/profil/profil.data'
import { istVollstaendig } from '@/features/profil/profil.rules'
import { demoNeuigkeiten, type Kennzahlen, type Neuigkeit } from './dashboard.demo'

export type ProfilUebersicht = { vorname: string | null; vollstaendig: boolean }

/** AC-1, AC-6: first name and completeness from the own profile (PROJ-4), read under RLS. */
export async function profilUebersicht(): Promise<ProfilUebersicht> {
  const nutzer = await angemeldeterNutzer()
  const profil = nutzer ? await eigenesProfil(nutzer.id) : null
  return { vorname: profil?.vorname ?? null, vollstaendig: profil ? istVollstaendig(profil) : false }
}

// AC-12: the data says itself whether it is demo, so whoever swaps in a real source drops the label too.
// Since PROJ-7 the numbers are real (active = a message in the last 30 days); only the news stay demo.
export async function kennzahlen(): Promise<{ werte: Kennzahlen; demo: boolean }> {
  return { werte: await chatKennzahlen(), demo: false }
}

export async function neuigkeiten(): Promise<{ eintraege: Neuigkeit[]; demo: boolean }> {
  return { eintraege: demoNeuigkeiten(new Date()), demo: true }
}

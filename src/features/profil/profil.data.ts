// Server-only data access for the own profile: read it, map it to and from the database row,
// and sign photo addresses (the bucket is private, AC-13).
import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { Profil } from './profil.rules'
import type { ProfilDaten } from './profil.schema'

export const FOTO_BUCKET = 'profilfotos'
const FOTO_GUELTIG_SEKUNDEN = 60 * 60

const SPALTEN =
  'vorname, nachname, studiengang, abschlussjahr, beruf, stadt, kurzvorstellung, interessen, linkedin, foto_pfad, stadt_sichtbar, beruf_sichtbar, linkedin_sichtbar'

type Zeile = {
  vorname: string | null
  nachname: string | null
  studiengang: 'MMK' | 'MPG' | null
  abschlussjahr: number | null
  beruf: string | null
  stadt: string | null
  kurzvorstellung: string | null
  interessen: string[] | null
  linkedin: string | null
  foto_pfad: string | null
  stadt_sichtbar: boolean
  beruf_sichtbar: boolean
  linkedin_sichtbar: boolean
}

export function ausZeile(z: Zeile): Profil {
  return {
    vorname: z.vorname,
    nachname: z.nachname,
    studiengang: z.studiengang,
    abschlussjahr: z.abschlussjahr,
    beruf: z.beruf,
    stadt: z.stadt,
    kurzvorstellung: z.kurzvorstellung,
    interessen: z.interessen ?? [],
    linkedin: z.linkedin,
    fotoPfad: z.foto_pfad,
    stadtSichtbar: z.stadt_sichtbar,
    berufSichtbar: z.beruf_sichtbar,
    linkedinSichtbar: z.linkedin_sichtbar,
  }
}

/** The columns a member may write (granted in the migration); the photo has its own actions. */
export function zuZeile(d: ProfilDaten) {
  return {
    vorname: d.vorname,
    nachname: d.nachname,
    studiengang: d.studiengang,
    abschlussjahr: d.abschlussjahr,
    beruf: d.beruf,
    stadt: d.stadt,
    kurzvorstellung: d.kurzvorstellung,
    interessen: d.interessen,
    linkedin: d.linkedin,
    stadt_sichtbar: d.stadtSichtbar,
    beruf_sichtbar: d.berufSichtbar,
    linkedin_sichtbar: d.linkedinSichtbar,
  }
}

/** The member's own profile, read through their session (RLS: own row only). */
export async function eigenesProfil(nutzerId: string): Promise<Profil | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('profiles').select(SPALTEN).eq('id', nutzerId).maybeSingle<Zeile>()
  if (error) throw new Error(`Profil nicht lesbar: ${error.message}`)
  return data ? ausZeile(data) : null
}

/** A short-lived signed address for a photo; members only (AC-13). */
export async function fotoAdresse(pfad: string | null): Promise<string | null> {
  if (!pfad) return null
  const supabase = await createClient()
  const { data } = await supabase.storage.from(FOTO_BUCKET).createSignedUrl(pfad, FOTO_GUELTIG_SEKUNDEN)
  return data?.signedUrl ?? null
}

// Server-only data for "Wissen & Insights", read through the member's session (row rules: members only).
// Author names and photos come from profile_fuer_mitglieder, never from the profiles table.
import 'server-only'
import type { Mitglied } from '@/features/mitglieder/mitglieder.rules'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { fotosSignieren } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'
import type { BeitragKurz } from './wissen.rules'
import type { Thema } from './wissen.schema'

export type Beitrag = BeitragKurz & {
  bearbeitetAm: string | null
  autorId: string
  /** null when the author's profile is no longer complete – shown as "Ehemaliges Mitglied". */
  autor: Mitglied | null
}

type Zeile = { id: string; autor_id: string; titel: string; thema: Thema; text: string; erstellt_am: string; bearbeitet_am: string | null }
type ProfilZeile = Omit<Mitglied, 'fotoAdresse' | 'interessen'> & { interessen: string[] | null; foto_pfad: string | null }

const SPALTEN = 'id, autor_id, titel, thema, text, erstellt_am, bearbeitet_am'

async function mitAutoren(zeilen: Zeile[]): Promise<Beitrag[]> {
  const ids = [...new Set(zeilen.map((z) => z.autor_id))]
  const supabase = await createClient()
  const { data } = ids.length
    ? await supabase
        .from('profile_fuer_mitglieder')
        .select('id, vorname, nachname, studiengang, abschlussjahr, stadt, beruf, kurzvorstellung, interessen, linkedin, foto_pfad')
        .in('id', ids)
    : { data: [] }
  const profile = (data ?? []) as ProfilZeile[]
  const fotos = await fotosSignieren(profile.map((p) => p.foto_pfad))
  const autoren = new Map<string, Mitglied>(
    profile.map(({ foto_pfad, interessen, ...rest }) => [
      rest.id,
      { ...rest, interessen: interessen ?? [], fotoAdresse: foto_pfad ? (fotos.get(foto_pfad) ?? null) : null },
    ])
  )
  return zeilen.map((z) => ({
    id: z.id,
    titel: z.titel,
    thema: z.thema,
    text: z.text,
    erstelltAm: z.erstellt_am,
    bearbeitetAm: z.bearbeitet_am,
    autorId: z.autor_id,
    autor: autoren.get(z.autor_id) ?? null,
  }))
}

/** AC-1: all posts, newest first. */
export async function alleBeitraege(): Promise<Beitrag[]> {
  if (!(await angemeldeterNutzer())) return []
  const supabase = await createClient()
  const { data, error } = await supabase.from('wissensbeitraege').select(SPALTEN).order('erstellt_am', { ascending: false })
  if (error) throw new Error(`Beiträge nicht lesbar: ${error.message}`)
  return mitAutoren((data ?? []) as Zeile[])
}

/** AC-3: one post, or null when it does not exist. */
export async function beitrag(id: string): Promise<Beitrag | null> {
  if (!(await angemeldeterNutzer())) return null
  const supabase = await createClient()
  const { data, error } = await supabase.from('wissensbeitraege').select(SPALTEN).eq('id', id).maybeSingle<Zeile>()
  if (error) throw new Error(`Beitrag nicht lesbar: ${error.message}`)
  return data ? (await mitAutoren([data]))[0]! : null
}

/** PROJ-5 AC-16: the newest posts for the dashboard. */
export async function neuesteBeitraege(anzahl = 3): Promise<Beitrag[]> {
  if (!(await angemeldeterNutzer())) return []
  const supabase = await createClient()
  const { data, error } = await supabase.from('wissensbeitraege').select(SPALTEN).order('erstellt_am', { ascending: false }).limit(anzahl)
  if (error) throw new Error(`Beiträge nicht lesbar: ${error.message}`)
  return mitAutoren((data ?? []) as Zeile[])
}

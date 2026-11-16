// Server-only data for chats and groups, always read through the member's own session – the row
// rules decide what is visible (AC-8, AC-21).
import 'server-only'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { fotosSignieren } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'
import { anzeigeName, type GruppeKurz, type MeinStatus } from './chats.rules'
import type { Kategorie } from './chats.schema'

export const SEITE = 50

export type ChatEintrag = {
  id: string
  art: 'einzel' | 'gruppe'
  name: string
  partnerId: string | null
  fotoAdresse: string | null
  letzteNachricht: string | null
  letzteNachrichtAm: string | null
  vonMir: boolean
  ungelesen: boolean
  stumm: boolean
}

export type Nachricht = { id: number; chat_id: string; absender_id: string | null; text: string; client_id: string; erstellt_am: string }

export type Person = { id: string; name: string; fotoAdresse: string | null }

export type ChatDetail = {
  id: string
  art: 'einzel' | 'gruppe'
  name: string
  kategorie: Kategorie | null
  beschreibung: string | null
  partner: Person | null
  teilnehmer: Person[]
  ichBinVerwalter: boolean
  stumm: boolean
  nachrichten: Nachricht[]
  weitereAeltere: boolean
}

type ProfilZeile = { id: string; vorname: string | null; nachname: string | null; foto_pfad: string | null }

async function personen(ids: string[]): Promise<Map<string, Person>> {
  const ergebnis = new Map<string, Person>()
  if (!ids.length) return ergebnis
  const supabase = await createClient()
  const { data } = await supabase.from('profile_fuer_mitglieder').select('id, vorname, nachname, foto_pfad').in('id', ids)
  const zeilen = (data ?? []) as ProfilZeile[]
  const fotos = await fotosSignieren(zeilen.map((z) => z.foto_pfad))
  for (const z of zeilen) {
    ergebnis.set(z.id, {
      id: z.id,
      name: anzeigeName([z.vorname, z.nachname].filter(Boolean).join(' ')),
      fotoAdresse: z.foto_pfad ? (fotos.get(z.foto_pfad) ?? null) : null,
    })
  }
  return ergebnis
}

/** AC-1, AC-13: the own chats, newest first. */
export async function meineChats(): Promise<ChatEintrag[]> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) return []
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('meine_chats')
  if (error) throw new Error(`Chats nicht lesbar: ${error.message}`)
  const zeilen = (data ?? []) as {
    id: string
    art: 'einzel' | 'gruppe'
    name: string | null
    partner_id: string | null
    foto_pfad: string | null
    letzte_nachricht: string | null
    letzte_nachricht_am: string | null
    letzter_absender: string | null
    ungelesen: boolean
    stumm: boolean
  }[]
  const fotos = await fotosSignieren(zeilen.map((z) => z.foto_pfad))
  return zeilen.map((z) => ({
    id: z.id,
    art: z.art,
    name: anzeigeName(z.name),
    partnerId: z.partner_id,
    fotoAdresse: z.foto_pfad ? (fotos.get(z.foto_pfad) ?? null) : null,
    letzteNachricht: z.letzte_nachricht,
    letzteNachrichtAm: z.letzte_nachricht_am,
    vonMir: z.letzter_absender === nutzer.id,
    ungelesen: z.ungelesen,
    stumm: z.stumm,
  }))
}

/** AC-2, AC-8: one chat with its newest messages; null when it does not exist or is not the member's. */
export async function chatMitNachrichten(chatId: string, vorId?: number): Promise<ChatDetail | null> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) return null
  const supabase = await createClient()
  const { data: chat } = await supabase
    .from('chats')
    .select('id, art, name, kategorie, beschreibung')
    .eq('id', chatId)
    .maybeSingle<{ id: string; art: 'einzel' | 'gruppe'; name: string | null; kategorie: Kategorie | null; beschreibung: string | null }>()
  if (!chat) return null

  const { data: teilnahmen } = await supabase
    .from('chat_teilnahmen')
    .select('profil_id, rolle, status, stumm')
    .eq('chat_id', chatId)
  const dabei = (teilnahmen ?? []).filter((t) => t.status === 'dabei')
  const ich = dabei.find((t) => t.profil_id === nutzer.id)
  const leute = await personen(dabei.map((t) => t.profil_id))

  let abfrage = supabase
    .from('nachrichten')
    .select('id, chat_id, absender_id, text, client_id, erstellt_am')
    .eq('chat_id', chatId)
    .order('erstellt_am', { ascending: false })
    .order('id', { ascending: false })
    .limit(SEITE + 1)
  if (vorId) abfrage = abfrage.lt('id', vorId)
  const { data: nachrichten, error } = await abfrage
  if (error) throw new Error(`Nachrichten nicht lesbar: ${error.message}`)
  const liste = (nachrichten ?? []) as Nachricht[]

  const partnerId = chat.art === 'einzel' ? (dabei.find((t) => t.profil_id !== nutzer.id)?.profil_id ?? null) : null
  return {
    id: chat.id,
    art: chat.art,
    name: chat.art === 'gruppe' ? anzeigeName(chat.name) : anzeigeName(partnerId ? leute.get(partnerId)?.name : null),
    kategorie: chat.kategorie,
    beschreibung: chat.beschreibung,
    partner: partnerId ? (leute.get(partnerId) ?? null) : null,
    teilnehmer: [...leute.values()],
    ichBinVerwalter: ich?.rolle === 'verwalter',
    stumm: ich?.stumm ?? false,
    nachrichten: liste.slice(0, SEITE).reverse(),
    weitereAeltere: liste.length > SEITE,
  }
}

/** AC-17, AC-21: every group with name, category and count – never its members. */
export async function gruppenUebersicht(): Promise<GruppeKurz[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('gruppen_uebersicht')
    .select('id, name, beschreibung, kategorie, sichtbarkeit, mitglieder, mein_status')
    .order('mitglieder', { ascending: false })
    .order('name')
  if (error) throw new Error(`Gruppen nicht lesbar: ${error.message}`)
  return (data ?? []).map((g) => ({
    id: g.id,
    name: g.name,
    beschreibung: g.beschreibung,
    kategorie: g.kategorie as Kategorie,
    sichtbarkeit: g.sichtbarkeit as 'offen' | 'privat',
    mitglieder: g.mitglieder,
    meinStatus: g.mein_status as MeinStatus,
  }))
}

export type Verwaltung = { anfragen: Person[]; mitglieder: (Person & { verwalter: boolean })[] }

/** AC-20, AC-22: requests and members of a group – the row rule shows requests to admins only. */
export async function gruppenVerwaltung(chatId: string): Promise<Verwaltung> {
  const supabase = await createClient()
  const { data } = await supabase.from('chat_teilnahmen').select('profil_id, rolle, status, beigetreten_am').eq('chat_id', chatId).order('beigetreten_am')
  const zeilen = data ?? []
  const leute = await personen(zeilen.map((z) => z.profil_id))
  const person = (id: string) => leute.get(id) ?? { id, name: anzeigeName(null), fotoAdresse: null }
  return {
    anfragen: zeilen.filter((z) => z.status === 'angefragt').map((z) => person(z.profil_id)),
    mitglieder: zeilen.filter((z) => z.status === 'dabei').map((z) => ({ ...person(z.profil_id), verwalter: z.rolle === 'verwalter' })),
  }
}

/** AC-15: members by name, for a new chat. Only complete profiles (the view), never oneself. */
export async function mitgliederSuchen(begriff: string): Promise<Person[]> {
  const nutzer = await angemeldeterNutzer()
  // Only letters, digits, spaces and hyphens reach the filter – nothing that could change its meaning.
  const sauber = begriff.replace(/[^\p{L}\p{N} -]/gu, '').trim()
  if (!nutzer || sauber.length < 2) return []
  const supabase = await createClient()
  const { data } = await supabase
    .from('profile_fuer_mitglieder')
    .select('id, vorname, nachname, foto_pfad')
    .or(`vorname.ilike.%${sauber}%,nachname.ilike.%${sauber}%`)
    .neq('id', nutzer.id)
    .order('vorname')
    .limit(8)
  const zeilen = (data ?? []) as ProfilZeile[]
  const fotos = await fotosSignieren(zeilen.map((z) => z.foto_pfad))
  return zeilen.map((z) => ({
    id: z.id,
    name: anzeigeName([z.vorname, z.nachname].filter(Boolean).join(' ')),
    fotoAdresse: z.foto_pfad ? (fotos.get(z.foto_pfad) ?? null) : null,
  }))
}

/** AC-10: number of chats with unread messages (muted ones left out). */
export async function zaehleUngelesen(): Promise<number> {
  const supabase = await createClient()
  const { data } = await supabase.rpc('anzahl_ungelesen')
  return typeof data === 'number' ? data : 0
}

/** PROJ-5 AC-10: the member's numbers – active chats (message in the last 30 days), own groups, members. */
export async function chatKennzahlen(): Promise<{ aktiveChats: number; gruppenchats: number; mitglieder: number }> {
  const chats = await meineChats()
  const grenze = Date.now() - 30 * 24 * 60 * 60 * 1000
  const supabase = await createClient()
  const { count } = await supabase.from('profile_fuer_mitglieder').select('id', { count: 'exact', head: true })
  return {
    aktiveChats: chats.filter((c) => c.letzteNachrichtAm && Date.parse(c.letzteNachrichtAm) >= grenze).length,
    gruppenchats: chats.filter((c) => c.art === 'gruppe').length,
    mitglieder: count ?? 0,
  }
}

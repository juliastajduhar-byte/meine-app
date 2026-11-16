'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { mailSenden } from '@/lib/mail'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { createClient } from '@/lib/supabase/server'
import { anzeigeName } from './chats.rules'
import { chatMitNachrichten, mitgliederSuchen, type Nachricht, type Person } from './chats.data'
import { gruppeBearbeitenEingabe, gruppeEingabe, MELDUNGEN_CHAT, meldungEingabe, nachrichtEingabe } from './chats.schema'

export type ChatZustand = {
  status: 'leer' | 'erfolg' | 'fehler'
  meldung?: string
  feldFehler?: Record<string, string>
}

const TECHNISCH = 'Da ist gerade etwas schiefgelaufen. Bitte versuch es gleich noch einmal.'
const NICHT_ERLAUBT = 'Das geht hier leider nicht.'
const PROFIL_FEHLT = 'Leg zuerst dein Profil an (Name, Studiengang, Jahrgang) – dann kannst du chatten.'

function protokolliere(was: string, ursache: unknown) {
  console.error(`[chats] ${was}:`, ursache instanceof Error ? ursache.message : ursache)
}

/** Turns the keys the database functions raise into words members understand. */
function alsMeldung(fehler: { message?: string; code?: string }): string {
  if (fehler.message?.includes('profil_unvollstaendig')) return PROFIL_FEHLT
  if (fehler.message?.includes('nicht_erlaubt') || fehler.message?.includes('nicht_gefunden')) return NICHT_ERLAUBT
  return TECHNISCH
}

async function eingeloggt() {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect('/anmelden?weiter=%2Fdashboard%2Fchats')
  return nutzer
}

function text(formData: FormData, name: string) {
  const wert = formData.get(name)
  return typeof wert === 'string' ? wert : ''
}

function feldFehler(issues: { path: PropertyKey[]; message: string }[]) {
  const fehler: Record<string, string> = {}
  for (const issue of issues) fehler[String(issue.path[0])] ??= issue.message
  return fehler
}

export type SendeErgebnis = { status: 'gesendet'; nachricht: Nachricht } | { status: 'fehler'; meldung: string }

/** AC-3, AC-9, EC-1, EC-2: the same client id never creates a second message. */
export async function nachrichtSenden(eingabe: { chatId: string; text: string; clientId: string }): Promise<SendeErgebnis> {
  await eingeloggt()
  const geprueft = nachrichtEingabe.safeParse(eingabe)
  if (!geprueft.success) return { status: 'fehler', meldung: geprueft.error.issues[0]?.message ?? MELDUNGEN_CHAT.leer }
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('nachricht_senden', {
      p_chat: geprueft.data.chatId,
      p_text: geprueft.data.text,
      p_client_id: geprueft.data.clientId,
    })
    if (error) return { status: 'fehler', meldung: alsMeldung(error) }
    const nachricht = (data as Nachricht[] | null)?.[0]
    if (!nachricht) throw new Error('keine Nachricht zurück')
    return { status: 'gesendet', nachricht }
  } catch (ursache) {
    protokolliere('senden', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
}

/** AC-5, AC-15, EC-4: opens the one direct chat with a member. */
export async function einzelchatOeffnen(profilId: string): Promise<ChatZustand> {
  await eingeloggt()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('einzelchat_oeffnen', { p_mit: profilId })
  if (error || typeof data !== 'string') {
    if (error) protokolliere('einzelchat', error.message)
    return { status: 'fehler', meldung: error ? alsMeldung(error) : TECHNISCH }
  }
  redirect(`/dashboard/chats/${data}`)
}

/** AC-16, EC-9 */
export async function gruppeErstellen(_vorher: ChatZustand, formData: FormData): Promise<ChatZustand> {
  await eingeloggt()
  const eingabe = gruppeEingabe.safeParse({
    name: text(formData, 'name'),
    beschreibung: text(formData, 'beschreibung'),
    kategorie: text(formData, 'kategorie'),
    sichtbarkeit: text(formData, 'sichtbarkeit'),
  })
  if (!eingabe.success) return { status: 'fehler', meldung: 'Bitte prüf die markierten Felder.', feldFehler: feldFehler(eingabe.error.issues) }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('gruppe_erstellen', {
    p_name: eingabe.data.name,
    p_beschreibung: eingabe.data.beschreibung,
    p_kategorie: eingabe.data.kategorie,
    p_sichtbarkeit: eingabe.data.sichtbarkeit,
  })
  if (error?.code === '23505') return { status: 'fehler', feldFehler: { name: MELDUNGEN_CHAT.nameVergeben } }
  if (error || typeof data !== 'string') {
    if (error) protokolliere('gruppe erstellen', error.message)
    return { status: 'fehler', meldung: error ? alsMeldung(error) : TECHNISCH }
  }
  revalidatePath('/dashboard', 'layout')
  redirect(`/dashboard/gruppenchats/${data}`)
}

/** AC-19, AC-20, EC-10: open groups let you in, private ones get a request. */
export async function gruppeBeitreten(chatId: string): Promise<ChatZustand> {
  await eingeloggt()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('gruppe_beitreten', { p_chat: chatId })
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath('/dashboard', 'layout')
  if (data === 'dabei') redirect(`/dashboard/gruppenchats/${chatId}`)
  return { status: 'erfolg', meldung: 'Deine Anfrage ist verschickt. Du bist dabei, sobald jemand aus der Gruppe sie annimmt.' }
}

async function verwaltungsAufruf(name: string, argumente: Record<string, unknown>, pfad: string): Promise<ChatZustand> {
  await eingeloggt()
  const supabase = await createClient()
  const { error } = await supabase.rpc(name, argumente)
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath(pfad)
  return { status: 'erfolg' }
}

/** AC-20, EC-11 */
export async function anfrageBeantworten(chatId: string, profilId: string, annehmen: boolean) {
  return verwaltungsAufruf('anfrage_beantworten', { p_chat: chatId, p_profil: profilId, p_annehmen: annehmen }, `/dashboard/gruppenchats/${chatId}`)
}

/** AC-22 */
export async function zumVerwalterMachen(chatId: string, profilId: string) {
  return verwaltungsAufruf('zum_verwalter_machen', { p_chat: chatId, p_profil: profilId }, `/dashboard/gruppenchats/${chatId}`)
}

/** AC-22 */
export async function gruppeBearbeiten(chatId: string, _vorher: ChatZustand, formData: FormData): Promise<ChatZustand> {
  const eingabe = gruppeBearbeitenEingabe.safeParse({
    name: text(formData, 'name'),
    beschreibung: text(formData, 'beschreibung'),
    kategorie: text(formData, 'kategorie'),
  })
  if (!eingabe.success) return { status: 'fehler', meldung: 'Bitte prüf die markierten Felder.', feldFehler: feldFehler(eingabe.error.issues) }
  await eingeloggt()
  const supabase = await createClient()
  const { error } = await supabase.rpc('gruppe_bearbeiten', {
    p_chat: chatId,
    p_name: eingabe.data.name,
    p_beschreibung: eingabe.data.beschreibung,
    p_kategorie: eingabe.data.kategorie,
  })
  if (error?.code === '23505') return { status: 'fehler', feldFehler: { name: MELDUNGEN_CHAT.nameVergeben } }
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath(`/dashboard/gruppenchats/${chatId}`)
  return { status: 'erfolg', meldung: 'Gespeichert.' }
}

/** AC-7: also withdraws an open request. */
export async function gruppeVerlassen(chatId: string): Promise<ChatZustand> {
  await eingeloggt()
  const supabase = await createClient()
  const { error } = await supabase.rpc('gruppe_verlassen', { p_chat: chatId })
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath('/dashboard', 'layout')
  redirect('/dashboard/gruppenchats')
}

/** AC-11 */
export async function stummschalten(chatId: string, stumm: boolean) {
  return verwaltungsAufruf('stummschalten', { p_chat: chatId, p_stumm: stumm }, '/dashboard')
}

/** AC-1, AC-10: opening a chat marks it read. */
export async function alsGelesenMarkieren(chatId: string): Promise<void> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) return
  const supabase = await createClient()
  await supabase.rpc('als_gelesen_markieren', { p_chat: chatId })
}

/** AC-23: stored first; the mail to the moderation follows (until go-live it is only logged). */
export async function personMelden(_vorher: ChatZustand, formData: FormData): Promise<ChatZustand> {
  const nutzer = await eingeloggt()
  const eingabe = meldungEingabe.safeParse({
    chatId: text(formData, 'chatId'),
    gemeldetId: text(formData, 'gemeldetId'),
    grund: text(formData, 'grund'),
  })
  if (!eingabe.success) return { status: 'fehler', feldFehler: feldFehler(eingabe.error.issues) }

  const supabase = await createClient()
  const { error } = await supabase.rpc('person_melden', {
    p_chat: eingabe.data.chatId,
    p_gemeldet: eingabe.data.gemeldetId,
    p_grund: eingabe.data.grund,
  })
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }

  try {
    const { data } = await supabase
      .from('profile_fuer_mitglieder')
      .select('id, vorname, nachname')
      .in('id', [eingabe.data.gemeldetId, nutzer.id])
    const name = (id: string) => {
      const p = (data ?? []).find((z) => z.id === id)
      return `${anzeigeName(p ? `${p.vorname ?? ''} ${p.nachname ?? ''}` : null)} (${id})`
    }
    await mailSenden({
      an: process.env.MODERATION_EMAIL ?? '',
      betreff: 'Neue Meldung im Alumni-Netzwerk',
      text: [
        'Ein Mitglied hat eine Person gemeldet.',
        '',
        `Gemeldet: ${name(eingabe.data.gemeldetId)}`,
        `Gemeldet von: ${name(nutzer.id)}`,
        `Chat: ${eingabe.data.chatId}`,
        `Zeitpunkt: ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })}`,
        '',
        'Grund:',
        eingabe.data.grund,
      ].join('\n'),
    })
  } catch (ursache) {
    // The report is stored either way; a failed mail must not make the member report twice.
    protokolliere('meldung mailen', ursache)
  }
  return { status: 'erfolg', meldung: 'Danke, wir schauen uns das an.' }
}

/** AC-15: members by name for the chat search. */
export async function mitgliederFinden(begriff: string): Promise<Person[]> {
  await eingeloggt()
  return mitgliederSuchen(begriff)
}

/** AC-2: the next 50 older messages, scrolled back in the history. */
export async function aeltereLaden(chatId: string, vorId: number): Promise<{ nachrichten: Nachricht[]; weitereAeltere: boolean }> {
  await eingeloggt()
  const chat = await chatMitNachrichten(chatId, vorId)
  return { nachrichten: chat?.nachrichten ?? [], weitereAeltere: chat?.weitereAeltere ?? false }
}

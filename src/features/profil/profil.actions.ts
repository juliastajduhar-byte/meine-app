'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { KeinBild, profilbildAufbereiten } from '@/lib/bild'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { createClient } from '@/lib/supabase/server'
import { eigenesProfil, FOTO_BUCKET, fotoAdresse, zuZeile } from './profil.data'
import { fotoDatei, MELDUNGEN_PROFIL, profilEingabe } from './profil.schema'

export type ProfilZustand = {
  status: 'leer' | 'erfolg' | 'fehler'
  meldung?: string
  feldFehler?: Record<string, string>
  /** After a photo change: the new signed address, or null when the photo was removed. */
  fotoAdresse?: string | null
}

const TECHNISCH = 'Da ist gerade etwas schiefgelaufen. Bitte versuch es gleich noch einmal.'

function protokolliere(was: string, ursache: unknown) {
  console.error(`[profil] ${was}:`, ursache instanceof Error ? ursache.message : ursache)
}

function text(formData: FormData, name: string) {
  const wert = formData.get(name)
  return typeof wert === 'string' ? wert : ''
}

async function eingeloggt() {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect('/anmelden?weiter=%2Fprofil%2Fbearbeiten')
  return nutzer
}

/** AC-3, AC-4, AC-8: validates on the server and writes only the member's own row. */
export async function profilSpeichern(_vorher: ProfilZustand, formData: FormData): Promise<ProfilZustand> {
  const nutzer = await eingeloggt()
  const eingabe = profilEingabe.safeParse({
    vorname: text(formData, 'vorname'),
    nachname: text(formData, 'nachname'),
    studiengang: text(formData, 'studiengang'),
    abschlussjahr: text(formData, 'abschlussjahr'),
    beruf: text(formData, 'beruf'),
    stadt: text(formData, 'stadt'),
    kurzvorstellung: text(formData, 'kurzvorstellung'),
    interessen: formData.getAll('interessen').filter((w): w is string => typeof w === 'string'),
    linkedin: text(formData, 'linkedin'),
    stadtSichtbar: formData.get('stadtSichtbar') === 'on',
    berufSichtbar: formData.get('berufSichtbar') === 'on',
    linkedinSichtbar: formData.get('linkedinSichtbar') === 'on',
  })
  if (!eingabe.success) {
    const feldFehler: Record<string, string> = {}
    for (const issue of eingabe.error.issues) feldFehler[String(issue.path[0])] ??= issue.message
    return { status: 'fehler', meldung: 'Bitte prüf die markierten Felder.', feldFehler }
  }

  try {
    const supabase = await createClient()
    // EC-1, EC-4: an update of the one existing row – saving twice never creates a second profile.
    const { error } = await supabase.from('profiles').update(zuZeile(eingabe.data)).eq('id', nutzer.id)
    if (error) throw new Error(error.message)
  } catch (ursache) {
    protokolliere('speichern', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
  revalidatePath('/', 'layout')
  redirect('/profil?hinweis=profil-gespeichert')
}

/** AC-11, AC-12, AC-14, EC-6, EC-8: new photo first, then switch, then delete the old one. */
export async function fotoHochladen(_vorher: ProfilZustand, formData: FormData): Promise<ProfilZustand> {
  const nutzer = await eingeloggt()
  const datei = fotoDatei.safeParse(formData.get('foto'))
  if (!datei.success) return { status: 'fehler', meldung: MELDUNGEN_PROFIL.foto }

  let bild: Buffer
  try {
    bild = await profilbildAufbereiten(await datei.data.arrayBuffer())
  } catch (ursache) {
    if (ursache instanceof KeinBild) return { status: 'fehler', meldung: MELDUNGEN_PROFIL.foto }
    protokolliere('foto aufbereiten', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }

  try {
    const supabase = await createClient()
    const alt = (await eigenesProfil(nutzer.id))?.fotoPfad ?? null
    // A fresh name each time, so an old signed address shows nothing once the photo is changed.
    const pfad = `${nutzer.id}/${crypto.randomUUID()}.webp`
    const hochgeladen = await supabase.storage.from(FOTO_BUCKET).upload(pfad, bild, { contentType: 'image/webp', upsert: false })
    if (hochgeladen.error) throw new Error(hochgeladen.error.message)

    const { error } = await supabase.from('profiles').update({ foto_pfad: pfad }).eq('id', nutzer.id)
    if (error) {
      await supabase.storage.from(FOTO_BUCKET).remove([pfad])
      throw new Error(error.message)
    }
    if (alt) await supabase.storage.from(FOTO_BUCKET).remove([alt])

    revalidatePath('/', 'layout')
    return { status: 'erfolg', meldung: 'Dein Foto ist gespeichert.', fotoAdresse: await fotoAdresse(pfad) }
  } catch (ursache) {
    protokolliere('foto hochladen', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
}

/** AC-12: the photo is removed from the profile and deleted from storage. */
export async function fotoEntfernen(): Promise<ProfilZustand> {
  const nutzer = await eingeloggt()
  try {
    const supabase = await createClient()
    const alt = (await eigenesProfil(nutzer.id))?.fotoPfad ?? null
    const { error } = await supabase.from('profiles').update({ foto_pfad: null }).eq('id', nutzer.id)
    if (error) throw new Error(error.message)
    if (alt) await supabase.storage.from(FOTO_BUCKET).remove([alt])
  } catch (ursache) {
    protokolliere('foto entfernen', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
  revalidatePath('/', 'layout')
  return { status: 'erfolg', meldung: 'Dein Foto ist entfernt.', fotoAdresse: null }
}

'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { createClient } from '@/lib/supabase/server'
import { beitragEingabe } from './wissen.schema'

export type WissenZustand = {
  status: 'leer' | 'erfolg' | 'fehler'
  meldung?: string
  feldFehler?: Record<string, string>
}

const TECHNISCH = 'Da ist gerade etwas schiefgelaufen. Bitte versuch es gleich noch einmal. Dein Text bleibt hier stehen.'
const PROFIL_FEHLT = 'Leg zuerst dein Profil an (Name, Studiengang, Jahrgang) – dann kannst du Beiträge schreiben.'

function protokolliere(was: string, ursache: unknown) {
  console.error(`[wissen] ${was}:`, ursache instanceof Error ? ursache.message : ursache)
}

function text(formData: FormData, name: string) {
  const wert = formData.get(name)
  return typeof wert === 'string' ? wert : ''
}

/**
 * AC-4 to AC-7, AC-11, EC-1, EC-5. Without an id it publishes, with an id it edits – the row rules let
 * only the author change a post and only members with a complete profile write one.
 */
export async function beitragSpeichern(id: string | null, _vorher: WissenZustand, formData: FormData): Promise<WissenZustand> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect('/anmelden?weiter=%2Fwissen')
  const eingabe = beitragEingabe.safeParse({
    titel: text(formData, 'titel'),
    thema: text(formData, 'thema'),
    text: text(formData, 'text'),
    clientId: text(formData, 'clientId'),
  })
  if (!eingabe.success) {
    const feldFehler: Record<string, string> = {}
    for (const issue of eingabe.error.issues) feldFehler[String(issue.path[0])] ??= issue.message
    return { status: 'fehler', meldung: 'Bitte prüf die markierten Felder.', feldFehler }
  }
  const { titel, thema, text: inhalt, clientId } = eingabe.data

  let ziel: string
  try {
    const supabase = await createClient()
    if (id) {
      const { data, error } = await supabase
        .from('wissensbeitraege')
        .update({ titel, thema, text: inhalt, bearbeitet_am: new Date().toISOString() })
        .eq('id', id)
        .eq('autor_id', nutzer.id)
        .select('id')
      if (error) throw new Error(error.message)
      // The row rule hides other people's posts from an update: nothing changed means "not yours" (AC-7).
      if (!data?.length) return { status: 'fehler', meldung: 'Diesen Beitrag kannst nur du ändern, wenn du ihn geschrieben hast.' }
      ziel = `/wissen/${id}?hinweis=beitrag-gespeichert`
    } else {
      const { data, error } = await supabase
        .from('wissensbeitraege')
        .upsert({ autor_id: nutzer.id, titel, thema, text: inhalt, client_id: clientId }, { onConflict: 'autor_id,client_id', ignoreDuplicates: true })
        .select('id')
      if (error?.code === '42501') return { status: 'fehler', meldung: PROFIL_FEHLT }
      if (error) throw new Error(error.message)
      let neueId = data?.[0]?.id as string | undefined
      if (!neueId) {
        // EC-1: the second click of a double submit finds the post the first one created.
        const { data: vorhanden } = await supabase.from('wissensbeitraege').select('id').eq('autor_id', nutzer.id).eq('client_id', clientId).maybeSingle()
        neueId = vorhanden?.id
      }
      if (!neueId) throw new Error('kein Beitrag zurück')
      ziel = `/wissen/${neueId}?hinweis=beitrag-veroeffentlicht`
    }
  } catch (ursache) {
    protokolliere('speichern', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
  revalidatePath('/wissen')
  revalidatePath('/dashboard')
  redirect(ziel)
}

/** AC-6, AC-7: only the author deletes; the row rule refuses everybody else. */
export async function beitragLoeschen(id: string): Promise<WissenZustand> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect('/anmelden?weiter=%2Fwissen')
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('wissensbeitraege').delete().eq('id', id).eq('autor_id', nutzer.id).select('id')
    if (error) throw new Error(error.message)
    if (!data?.length) return { status: 'fehler', meldung: 'Diesen Beitrag kannst nur du löschen, wenn du ihn geschrieben hast.' }
  } catch (ursache) {
    protokolliere('löschen', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
  revalidatePath('/wissen')
  revalidatePath('/dashboard')
  redirect('/wissen?hinweis=beitrag-geloescht')
}

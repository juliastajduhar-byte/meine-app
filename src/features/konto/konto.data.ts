// Server-only data access for the account: current member, data export (AC-14), deletion (AC-13).
import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export async function aktuellerNutzer() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return data.user ?? null
}

/** Everything stored about the logged-in member. Later features add their data here. */
export async function datenExport() {
  const supabase = await createClient()
  const { data: nutzer } = await supabase.auth.getUser()
  if (!nutzer.user) return null

  // Read through the member's own session, so RLS limits it to their own row.
  const { data: profil, error } = await supabase.from('profiles').select('*').eq('id', nutzer.user.id).maybeSingle()
  if (error) throw new Error(`Profil nicht lesbar: ${error.message}`)

  return {
    exportiert_am: new Date().toISOString(),
    konto: {
      id: nutzer.user.id,
      email: nutzer.user.email,
      erstellt_am: nutzer.user.created_at,
      bestaetigt_am: nutzer.user.email_confirmed_at ?? null,
      letzte_anmeldung: nutzer.user.last_sign_in_at ?? null,
    },
    profil,
  }
}

/** Deletes the account at once; the profile goes with it (on delete cascade). */
export async function kontoLoeschen(nutzerId: string) {
  const { error } = await createAdminClient().auth.admin.deleteUser(nutzerId)
  if (error) throw new Error(`Konto nicht löschbar: ${error.message}`)
}

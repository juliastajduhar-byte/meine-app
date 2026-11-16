// Server-only data access for the account: current member and deletion (AC-13).
import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export async function aktuellerNutzer() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return data.user ?? null
}

/** Deletes the account at once; the profile goes with it (on delete cascade). */
export async function kontoLoeschen(nutzerId: string) {
  const { error } = await createAdminClient().auth.admin.deleteUser(nutzerId)
  if (error) throw new Error(`Konto nicht löschbar: ${error.message}`)
}

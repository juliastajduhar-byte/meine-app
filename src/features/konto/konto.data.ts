// Server-only data access for the account: current member and deletion (AC-13).
import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { FOTO_BUCKET } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'

export async function aktuellerNutzer() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return data.user ?? null
}

/**
 * Deletes the account at once; the profile goes with it (on delete cascade). Files are not covered
 * by the cascade, so the member's photos are removed first (PROJ-4 AC-16, EC-7).
 */
export async function kontoLoeschen(nutzerId: string) {
  const admin = createAdminClient()
  const fotos = admin.storage.from(FOTO_BUCKET)
  const { data: dateien, error: listeFehler } = await fotos.list(nutzerId)
  if (listeFehler) throw new Error(`Fotos nicht lesbar: ${listeFehler.message}`)
  if (dateien?.length) {
    const { error: fotoFehler } = await fotos.remove(dateien.map((d) => `${nutzerId}/${d.name}`))
    if (fotoFehler) throw new Error(`Fotos nicht löschbar: ${fotoFehler.message}`)
  }

  const { error } = await admin.auth.admin.deleteUser(nutzerId)
  if (error) throw new Error(`Konto nicht löschbar: ${error.message}`)
}

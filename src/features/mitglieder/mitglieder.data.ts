// Server-only: every complete member profile as other members may see it (AC-1, AC-8). Read only
// through the view profile_fuer_mitglieder – hidden fields are already empty there.
import 'server-only'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { fotosSignieren } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'
import type { Mitglied } from './mitglieder.rules'

type Zeile = Omit<Mitglied, 'fotoAdresse' | 'interessen'> & { interessen: string[] | null; foto_pfad: string | null }

export async function alleMitglieder(): Promise<{ mitglieder: Mitglied[]; ichId: string | null }> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) return { mitglieder: [], ichId: null }
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profile_fuer_mitglieder')
    .select('id, vorname, nachname, studiengang, abschlussjahr, stadt, beruf, kurzvorstellung, interessen, linkedin, foto_pfad')
    .order('nachname')
    .order('vorname')
  if (error) throw new Error(`Mitglieder nicht lesbar: ${error.message}`)
  const zeilen = (data ?? []) as Zeile[]
  const fotos = await fotosSignieren(zeilen.map((z) => z.foto_pfad))
  return {
    ichId: nutzer.id,
    mitglieder: zeilen.map(({ foto_pfad, interessen, ...rest }) => ({
      ...rest,
      interessen: interessen ?? [],
      fotoAdresse: foto_pfad ? (fotos.get(foto_pfad) ?? null) : null,
    })),
  }
}

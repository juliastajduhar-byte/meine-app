// Server-only data for the dashboard: what it needs to know about the member's own profile.
import 'server-only'

export type ProfilUebersicht = { vorname: string | null; vollstaendig: boolean }

/**
 * AC-1, AC-6. The profile has no name or study fields yet – PROJ-4 adds them and reads them here,
 * through the member's own session (RLS: own row only). Until then: no first name, not complete.
 */
export async function profilUebersicht(): Promise<ProfilUebersicht> {
  return { vorname: null, vollstaendig: false }
}

// Server-only data for the dashboard overview.
import 'server-only'
import { DEMO_KENNZAHLEN, demoNeuigkeiten, type Kennzahlen, type Neuigkeit } from './dashboard.demo'

export type ProfilUebersicht = { vorname: string | null; vollstaendig: boolean }

/**
 * AC-1, AC-6. The profile has no name or study fields yet – PROJ-4 adds them and reads them here,
 * through the member's own session (RLS: own row only). Until then: no first name, not complete.
 */
export async function profilUebersicht(): Promise<ProfilUebersicht> {
  return { vorname: null, vollstaendig: false }
}

// AC-12: the data says itself whether it is demo, so whoever swaps in a real source drops the label too.
export async function kennzahlen(): Promise<{ werte: Kennzahlen; demo: boolean }> {
  return { werte: DEMO_KENNZAHLEN, demo: true }
}

export async function neuigkeiten(): Promise<{ eintraege: Neuigkeit[]; demo: boolean }> {
  return { eintraege: demoNeuigkeiten(new Date()), demo: true }
}

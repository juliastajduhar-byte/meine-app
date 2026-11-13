// Server-only sources for the dashboard previews (AC-4). Chats (PROJ-7) and Wissen & Insights
// (PROJ-9) do not exist yet, so both return nothing and the previews show their empty hint (AC-5).
// Those features replace the bodies with real queries; the preview itself stays as it is.
import 'server-only'

export type VorschauEintrag = { id: string; titel: string; zusatz?: string; href: string }
export type VorschauDaten = { eintraege: VorschauEintrag[]; ungelesen?: number }

export async function neueNachrichten(): Promise<VorschauDaten> {
  return { eintraege: [], ungelesen: 0 }
}

export async function neuesteBeitraege(): Promise<VorschauDaten> {
  return { eintraege: [] }
}

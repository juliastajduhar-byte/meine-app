import type { Metadata } from "next"
import { PlaceholderPage } from "@/features/startseite/placeholder-page"

// Placeholder so the dashboard card never leads to a 404; PROJ-7 replaces it.
export const metadata: Metadata = { title: "Chats – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return <PlaceholderPage titel="Chats" />
}

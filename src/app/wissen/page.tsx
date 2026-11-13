import type { Metadata } from "next"
import { PlaceholderPage } from "@/features/startseite/placeholder-page"

// Placeholder so the main navigation never leads to a 404; the owning feature replaces it.
export const metadata: Metadata = { title: "Wissen & Insights – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return <PlaceholderPage titel="Wissen & Insights" />
}

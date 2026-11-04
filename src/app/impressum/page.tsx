import type { Metadata } from "next"
import { PlaceholderPage } from "@/features/startseite/placeholder-page"

export const metadata: Metadata = { title: "Impressum – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return <PlaceholderPage titel="Impressum" />
}

import type { Metadata } from "next"
import { LeerZustand, Seitenkopf } from "@/components/seitenmuster"

// Placeholder inside the dashboard area until PROJ-7 replaces it.
export const metadata: Metadata = { title: "Chats – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return (
    <>
      <Seitenkopf titel="Chats" />
      <LeerZustand text="Hier schreibst du bald direkt mit anderen Mitgliedern. Diese Seite folgt in Kürze." />
    </>
  )
}

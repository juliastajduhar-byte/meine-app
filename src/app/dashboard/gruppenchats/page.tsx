import type { Metadata } from "next"
import { LeerZustand, Seitenkopf } from "@/components/seitenmuster"

// Placeholder inside the dashboard area until PROJ-7 replaces it.
export const metadata: Metadata = { title: "Gruppenchats – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return (
    <>
      <Seitenkopf titel="Gruppenchats" />
      <LeerZustand text="Hier findest du bald Gruppen zu Studium, Karriere und Interessen. Diese Seite folgt in Kürze." />
    </>
  )
}

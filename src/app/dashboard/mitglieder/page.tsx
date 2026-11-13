import type { Metadata } from "next"
import { LeerZustand, Seitenkopf } from "@/components/seitenmuster"

// Placeholder inside the dashboard area until PROJ-6 replaces it.
export const metadata: Metadata = { title: "Mitgliederverzeichnis – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return (
    <>
      <Seitenkopf titel="Mitgliederverzeichnis" />
      <LeerZustand text="Hier findest du bald alle Mitglieder – als Liste und auf der Karte. Diese Seite folgt in Kürze." />
    </>
  )
}

import Link from "next/link"
import { Kachel } from "@/components/kachel"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Seitenkopf } from "@/components/seitenmuster"
import { Button } from "@/components/ui/button"
import type { ProfilUebersicht } from "./dashboard.data"
import { begruessung } from "./dashboard.rules"
import { Einstiege } from "./einstiege"
import { Vorschau } from "./vorschau"
import { neueNachrichten, neuesteBeitraege } from "./vorschau-quellen"

// The member's start page after login (AC-9): greeting, profile hint, the areas and two small previews.
export function DashboardSeite({ profil }: { profil: ProfilUebersicht }) {
  return (
    <div className="grid gap-10">
      <Seitenkopf titel={begruessung(profil.vorname)} untertitel="Schön, dass du da bist." />

      {!profil.vollstaendig && (
        // AC-6: a reminder, not an error – grey, not red.
        <Kachel ton="grau" className="grid justify-items-start gap-4 md:flex md:items-center md:justify-between">
          <p className="max-w-[60ch]">
            Dein Profil ist noch nicht vollständig. Andere finden dich leichter, wenn Name, Studiengang und Jahrgang
            drinstehen.
          </p>
          <Button asChild>
            <Link href="/profil">
              Profil vervollständigen
              <PfeilPunkt />
            </Link>
          </Button>
        </Kachel>
      )}

      <Einstiege />

      <section aria-labelledby="neues-titel" className="grid gap-4">
        <h2 id="neues-titel" className="display text-[clamp(40px,6vw,72px)]">
          Neues für dich
        </h2>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 md:grid-cols-2">
          <Vorschau
            id="vorschau-nachrichten"
            titel="Nachrichten"
            laden={neueNachrichten}
            alleHref="/chats"
            leer={{
              text: "Noch keine Nachrichten. Finde Leute aus deinem Jahrgang und schreib ihnen.",
              aktion: { label: "Mitglieder finden", href: "/netzwerk" },
            }}
          />
          <Vorschau
            id="vorschau-beitraege"
            titel="Alumni-Stories & Beiträge"
            laden={neuesteBeitraege}
            alleHref="/wissen"
            leer={{
              text: "Noch keine Stories. Teile als Erste:r deine Erfahrungen.",
              aktion: { label: "Zu Wissen & Insights", href: "/wissen" },
            }}
          />
        </div>
      </section>
    </div>
  )
}

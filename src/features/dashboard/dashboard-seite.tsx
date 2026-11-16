import * as React from "react"
import Link from "next/link"
import { Kachel } from "@/components/kachel"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { LadeZustand, Seitenkopf } from "@/components/seitenmuster"
import { Button } from "@/components/ui/button"
import { meineChats } from "@/features/chats/chats.data"
import { neuesteBeitraege } from "@/features/wissen/wissen.data"
import { BeitragsVorschau } from "./beitrags-vorschau"
import { BereichFehlergrenze } from "./bereich-fehlergrenze"
import { ChatVorschau } from "./chat-vorschau"
import { kennzahlen, type ProfilUebersicht } from "./dashboard.data"
import { begruessung } from "./dashboard.rules"
import { Kennzahlen } from "./kennzahlen"

// The overview after login (AC-1, AC-9), inside the dashboard area of PROJ-3.
export function DashboardSeite({ profil }: { profil: ProfilUebersicht }) {
  return (
    <div className="grid gap-8">
      <Seitenkopf
        titel={begruessung(profil.vorname)}
        untertitel="Schön, dass du da bist. Hier findest du deine Chats, Gruppen und Kontakte."
        untertitelBreit
      />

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

      {/* AC-7: the numbers load and fail on their own. */}
      <BereichFehlergrenze>
        <React.Suspense fallback={<LadeZustand zeilen={1} beschriftung="Zahlen werden geladen …" />}>
          <KennzahlenLaden />
        </React.Suspense>
      </BereichFehlergrenze>

      {/* AC-15: the open chats, loading and failing on their own. */}
      <BereichFehlergrenze>
        <React.Suspense fallback={<LadeZustand zeilen={3} beschriftung="Chats werden geladen …" />}>
          <ChatVorschauLaden />
        </React.Suspense>
      </BereichFehlergrenze>

      {/* AC-16: the newest posts, loading and failing on their own. */}
      <BereichFehlergrenze>
        <React.Suspense fallback={<LadeZustand zeilen={3} beschriftung="Beiträge werden geladen …" />}>
          <BeitragsVorschauLaden />
        </React.Suspense>
      </BereichFehlergrenze>
    </div>
  )
}

export async function KennzahlenLaden() {
  const { werte, demo } = await kennzahlen()
  return <Kennzahlen werte={werte} demo={demo} />
}

export async function ChatVorschauLaden() {
  return <ChatVorschau chats={await meineChats()} jetzt={new Date()} />
}

export async function BeitragsVorschauLaden() {
  return <BeitragsVorschau beitraege={await neuesteBeitraege(3)} />
}

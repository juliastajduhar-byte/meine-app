import * as React from "react"
import Link from "next/link"
import { Kachel } from "@/components/kachel"
import { LadeZustand, LeerZustand } from "@/components/seitenmuster"
import { Badge } from "@/components/ui/badge"
import { anzahlText } from "./dashboard.rules"
import { VorschauFehlergrenze } from "./vorschau-fehlergrenze"
import type { VorschauDaten } from "./vorschau-quellen"

type Leer = { text: string; aktion: { label: string; href: string } }

const HOECHSTENS = 3

// AC-4: a compact preview with up to three entries. Each one loads on its own (AC-7, EC-1).
export function Vorschau({
  id,
  titel,
  laden,
  leer,
  alleHref,
}: {
  id: string
  titel: string
  laden: () => Promise<VorschauDaten>
  leer: Leer
  alleHref: string
}) {
  return (
    <Kachel ton="weiss" className="grid content-start gap-4">
      <h3 id={id} className="text-xs font-semibold uppercase tracking-widest">
        {titel}
      </h3>
      <VorschauFehlergrenze>
        <React.Suspense fallback={<LadeZustand zeilen={HOECHSTENS} beschriftung={`${titel} werden geladen …`} />}>
          <VorschauInhalt titelId={id} laden={laden} leer={leer} alleHref={alleHref} />
        </React.Suspense>
      </VorschauFehlergrenze>
    </Kachel>
  )
}

export async function VorschauInhalt({
  titelId,
  laden,
  leer,
  alleHref,
}: {
  titelId: string
  laden: () => Promise<VorschauDaten>
  leer: Leer
  alleHref: string
}) {
  const { eintraege, ungelesen } = await laden()
  // AC-5: no content yet → a friendly hint with the way to the first action, never demo content.
  if (eintraege.length === 0) return <LeerZustand text={leer.text} aktion={leer.aktion} />

  return (
    <div className="grid gap-3">
      {!!ungelesen && <Badge variant="neu" className="justify-self-start">{anzahlText(ungelesen)} ungelesen</Badge>}
      <ul aria-labelledby={titelId} className="grid gap-2">
        {eintraege.slice(0, HOECHSTENS).map((e) => (
          <li key={e.id}>
            <Link
              href={e.href}
              className="block rounded-md p-3 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span className="block font-medium">{e.titel}</span>
              {e.zusatz && <span className="block text-sm text-muted-foreground">{e.zusatz}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <Link href={alleHref} className="text-sm font-medium underline underline-offset-4 hover:text-primary">
        Alle ansehen
      </Link>
    </div>
  )
}

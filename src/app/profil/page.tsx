import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Meldung } from "@/features/konto/formular-teile"
import { aktuellerNutzer } from "@/features/konto/konto.data"
import { KontoEinstellungen } from "@/features/konto/konto-einstellungen"
import { MELDUNGEN } from "@/features/konto/konto.rules"

// "Mein Profil": the member's own page behind the profile circle. Today it holds the account functions
// (logout, data export, deletion); PROJ-4 adds the profile itself above them.
export const metadata: Metadata = { title: "Mein Profil – Alumni-Netzwerk DHBW Mannheim" }

export default async function Page({ searchParams }: { searchParams: Promise<{ willkommen?: string; passwort?: string }> }) {
  // The proxy already guards this page; checking again here keeps it safe on its own (AC-6).
  const nutzer = await aktuellerNutzer()
  if (!nutzer) redirect("/anmelden?weiter=%2Fprofil")
  const { willkommen, passwort } = await searchParams

  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto grid max-w-[1240px] gap-6 px-4 pb-24 pt-12 md:pt-16">
        <div>
          <h1 className="display text-[clamp(56px,10vw,140px)]">Mein Profil</h1>
          <p className="mt-5 text-muted-foreground">Angemeldet als {nutzer.email}</p>
        </div>
        {willkommen && (
          <Meldung art="erfolg">
            <b>Willkommen bei digital.connect!</b> Deine E-Mail-Adresse ist bestätigt.
          </Meldung>
        )}
        {passwort === "neu" && <Meldung art="erfolg">{MELDUNGEN.passwortGeaendert}</Meldung>}
        <KontoEinstellungen />
      </main>
      <SiteFooter />
    </>
  )
}

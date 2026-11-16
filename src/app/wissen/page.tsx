import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Seitenkopf } from "@/components/seitenmuster"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { BeitragsListe } from "@/features/wissen/beitrags-liste"
import { alleBeitraege } from "@/features/wissen/wissen.data"
import { wissenFilter } from "@/features/wissen/wissen.schema"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Wissen & Insights – Alumni-Netzwerk DHBW Mannheim" }

// PROJ-9 AC-1, AC-2, AC-8: all posts for members; search and topic come from the address.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!(await angemeldeterNutzer())) redirect("/anmelden?weiter=%2Fwissen")
  const suche = await searchParams
  const filter = wissenFilter.parse({ q: suche.q ?? "", thema: suche.thema })
  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto grid max-w-[1240px] gap-2 px-4 pb-24">
        <Seitenkopf
          titel="Wissen & Insights"
          untertitel="Alumni-Stories, Tipps und Erfahrungen aus Studium und Beruf."
          aktion={
            <Button asChild>
              <Link href="/wissen/neu">
                Beitrag schreiben
                <PfeilPunkt />
              </Link>
            </Button>
          }
        />
        <BeitragsListe beitraege={await alleBeitraege()} filter={filter} />
      </main>
      <SiteFooter />
    </>
  )
}

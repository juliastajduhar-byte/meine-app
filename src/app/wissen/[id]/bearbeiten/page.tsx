import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { Seitenkopf } from "@/components/seitenmuster"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { BeitragFormular } from "@/features/wissen/beitrag-formular"
import { beitrag } from "@/features/wissen/wissen.data"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Beitrag bearbeiten – Wissen & Insights" }

// PROJ-9 AC-6, AC-7: only the author gets the form; the server action and the row rule check again.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect(`/anmelden?weiter=${encodeURIComponent(`/wissen/${id}/bearbeiten`)}`)
  const gefunden = await beitrag(id)
  if (!gefunden) notFound()
  if (gefunden.autorId !== nutzer.id) redirect(`/wissen/${id}`)
  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto grid max-w-[880px] gap-6 px-4 pb-24">
        <Seitenkopf titel="Beitrag bearbeiten" />
        <BeitragFormular beitrag={{ id: gefunden.id, titel: gefunden.titel, thema: gefunden.thema, text: gefunden.text, inhalt: gefunden.inhalt }} />
      </main>
      <SiteFooter />
    </>
  )
}

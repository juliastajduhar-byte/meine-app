import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { BeitragAnsicht } from "@/features/wissen/beitrag-ansicht"
import { beitrag } from "@/features/wissen/wissen.data"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Beitrag – Wissen & Insights" }

// PROJ-9 AC-3, AC-8: one post for members.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect(`/anmelden?weiter=${encodeURIComponent(`/wissen/${id}`)}`)
  const gefunden = await beitrag(id)
  if (!gefunden) notFound()
  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto max-w-[1240px] px-4">
        <BeitragAnsicht beitrag={gefunden} ichId={nutzer.id} />
      </main>
      <SiteFooter />
    </>
  )
}

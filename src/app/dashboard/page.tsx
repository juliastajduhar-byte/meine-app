import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { profilUebersicht } from "@/features/dashboard/dashboard.data"
import { DashboardSeite } from "@/features/dashboard/dashboard-seite"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Dashboard – Alumni-Netzwerk DHBW Mannheim" }

export default async function Page() {
  // The proxy already guards this page; checking again here keeps it safe on its own (AC-8).
  if (!(await angemeldeterNutzer())) redirect("/anmelden?weiter=%2Fdashboard")
  const profil = await profilUebersicht()

  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto max-w-[1240px] px-4 pb-24">
        <DashboardSeite profil={profil} />
      </main>
      <SiteFooter />
    </>
  )
}

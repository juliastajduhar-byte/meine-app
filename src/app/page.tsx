import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { AlumniStory } from "@/features/startseite/alumni-story"
import { DabeiSein } from "@/features/startseite/dabei-sein"
import { Faq } from "@/features/startseite/faq"
import { Hero } from "@/features/startseite/hero"
import { JobsVorschau } from "@/features/startseite/jobs-vorschau"
import { SoGehts } from "@/features/startseite/so-gehts"
import { WasDichErwartet } from "@/features/startseite/was-dich-erwartet"
import { Zahlen } from "@/features/startseite/zahlen"

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="inhalt">
        <Hero />
        <Zahlen />
        <WasDichErwartet />
        <SoGehts />
        <JobsVorschau />
        <AlumniStory />
        <Faq />
        <DabeiSein />
      </main>
      <SiteFooter />
    </>
  )
}

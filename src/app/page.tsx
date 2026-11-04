import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Faq } from "@/features/startseite/faq"
import { Hero } from "@/features/startseite/hero"
import { Nutzen } from "@/features/startseite/nutzen"
import { Studiengaenge } from "@/features/startseite/studiengaenge"

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="inhalt">
        <Hero />
        <Nutzen />
        <Studiengaenge />
        <Faq />
      </main>
      <SiteFooter />
    </>
  )
}

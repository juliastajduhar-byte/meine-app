import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"

export function PlaceholderPage({ titel }: { titel: string }) {
  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-4xl font-bold tracking-tight">{titel}</h1>
        <p className="mt-4 text-muted-foreground">Diese Seite folgt in Kürze.</p>
        <Button asChild className="mt-8" variant="outline">
          <Link href="/">Zurück zur Startseite</Link>
        </Button>
      </main>
      <SiteFooter />
    </>
  )
}

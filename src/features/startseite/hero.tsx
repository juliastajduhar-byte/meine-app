import Link from "next/link"
import { Button } from "@/components/ui/button"
import { hero } from "./startseite.content"

export function Hero() {
  return (
    <section aria-labelledby="hero-titel" className="bg-accent">
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
        <h1
          id="hero-titel"
          className="max-w-3xl text-4xl font-bold tracking-tight md:text-5xl"
        >
          {hero.titel}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          {hero.text}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/registrieren">Jetzt registrieren</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/anmelden">Anmelden</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

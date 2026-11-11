import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"

// Placeholder mark in the style of the DHBW logo until the use of the original is cleared.
function Bildmarke() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false" className="size-8 shrink-0">
      <path d="M3 15 L17 9 V33 L3 39Z" fill="hsl(var(--primary))" />
      <path d="M13 11 L37 2 V27 L13 36Z" fill="hsl(var(--grau))" style={{ mixBlendMode: "multiply" }} />
    </svg>
  )
}

export function SiteHeader() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-4">
        <Link
          href="/"
          aria-label="Alumni-Netzwerk MMK · MPG – zur Startseite"
          className="flex shrink-0 items-center gap-2.5 rounded-sm text-xs font-semibold uppercase leading-tight tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:text-sm"
        >
          <Bildmarke />
          <span className="whitespace-nowrap">
            Alumni
            <br />
            MMK · MPG
          </span>
        </Link>
        <nav aria-label="Konto" className="flex items-center gap-3 sm:gap-5">
          <Button asChild variant="link" className="text-sm">
            <Link href="/anmelden">Anmelden</Link>
          </Button>
          <Button asChild className="h-9 pl-3.5 text-xs sm:h-11 sm:pl-5 sm:text-sm [&_.pfeil-punkt]:size-6 sm:[&_.pfeil-punkt]:size-7">
            <Link href="/registrieren">
              Registrieren
              <PfeilPunkt />
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}

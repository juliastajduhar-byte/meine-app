import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"

export function SiteHeader() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-4">
        {/* There is no logo yet: a plainly marked placeholder holds its place. */}
        <Link
          href="/"
          aria-label="digital.connect – zur Startseite"
          className="grid h-10 w-24 shrink-0 place-items-center rounded-md border border-dashed border-grau bg-muted text-xs font-semibold uppercase tracking-widest text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Logo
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

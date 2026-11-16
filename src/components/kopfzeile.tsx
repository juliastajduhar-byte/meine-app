import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { HauptNavigation } from "./haupt-navigation"
import { MobilMenue } from "./mobil-menue"
import { ProfilLink } from "./profil-link"

// The two header variants (AC-1, AC-2). Pure display, chosen by SiteHeader on the server.

function LogoPlatzhalter({ href, label }: { href: string; label: string }) {
  // There is no logo yet: a plainly marked placeholder holds its place.
  return (
    <Link
      href={href}
      aria-label={label}
      className="grid h-10 w-24 shrink-0 place-items-center rounded-md border border-dashed border-grau bg-muted text-xs font-semibold uppercase tracking-widest text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      Logo
    </Link>
  )
}

const rahmen = "mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-4"

export function KopfzeileAusgeloggt() {
  return (
    <header className="border-b bg-background">
      <div className={rahmen}>
        <LogoPlatzhalter href="/" label="digital.connect – zur Startseite" />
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

export function KopfzeileEingeloggt({
  email,
  initialen,
  fotoAdresse,
}: {
  email: string
  initialen: string
  fotoAdresse: string | null
}) {
  return (
    <header className="border-b bg-background">
      <div className={rahmen}>
        <LogoPlatzhalter href="/dashboard" label="digital.connect – zum Dashboard" />
        <div className="hidden md:block">
          <HauptNavigation />
        </div>
        <div className="hidden md:block">
          <ProfilLink email={email} initialen={initialen} fotoAdresse={fotoAdresse} />
        </div>
        <div className="md:hidden">
          <MobilMenue email={email} />
        </div>
      </div>
    </header>
  )
}

import Link from "next/link"
import { Button } from "@/components/ui/button"

export function SiteHeader() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="rounded-md text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span className="text-primary">Alumni</span>-Netzwerk
          <span className="ml-2 hidden text-sm font-normal text-muted-foreground sm:inline">
            DHBW Mannheim
          </span>
        </Link>
        <nav aria-label="Konto" className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/anmelden">Anmelden</Link>
          </Button>
          <Button asChild>
            <Link href="/registrieren">Registrieren</Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}

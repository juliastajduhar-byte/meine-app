"use client"

import * as React from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { HauptNavigation } from "./haupt-navigation"

// Navigation below md (AC-5): a labelled "Menü" button opens a drawer. Sheet brings the focus trap
// and closing with Esc; a link click closes it as well.
export function MobilMenue({ email }: { email: string }) {
  const [offen, setOffen] = React.useState(false)
  const schliessen = React.useCallback(() => setOffen(false), [])

  return (
    <Sheet open={offen} onOpenChange={setOffen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 pr-3.5">
          <Menu aria-hidden="true" />
          Menü
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(320px,85vw)] gap-6 p-6">
        <SheetHeader className="text-left">
          <SheetTitle className="display text-5xl">Menü</SheetTitle>
          <SheetDescription title={email} className="truncate">
            Angemeldet als {email}
          </SheetDescription>
        </SheetHeader>
        <HauptNavigation variante="liste" onNavigieren={schliessen} />
        {/* Same idea as the circle on desktop: one entry for everything about the own account. */}
        <div className="border-t border-border pt-6">
          <Link
            href="/profil"
            onClick={schliessen}
            className="inline-flex h-12 w-full items-center rounded-full border border-border px-5 text-sm font-medium uppercase tracking-wide hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Mein Profil
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  )
}

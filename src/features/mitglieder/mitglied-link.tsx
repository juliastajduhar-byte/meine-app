"use client"

import * as React from "react"
import { ProfilAvatar } from "@/components/profil-avatar"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { MitgliedDialog } from "./mitglied-dialog"
import { mitgliedProfilLaden } from "./mitglieder.actions"
import type { Mitglied } from "./mitglieder.rules"

export type PersonKurz = { id: string | null; name: string; fotoAdresse: string | null }

function initialenVon(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((t) => t.charAt(0))
    .join("")
    .toUpperCase()
}

// PROJ-7 AC-31, EC-15, EC-16: a name and/or photo that opens the member's profile. The profile is only
// loaded on click. Without an id ("Ehemaliges Mitglied") it is plain text.
export function MitgliedLink({
  person,
  ichId,
  anzeige = "beides",
  className,
}: {
  person: PersonKurz
  ichId: string
  anzeige?: "bild" | "name" | "beides"
  className?: string
}) {
  const [mitglied, setMitglied] = React.useState<Mitglied | null>(null)
  const [weg, setWeg] = React.useState(false)
  const [laedt, starten] = React.useTransition()

  const inhalt = (
    <>
      {anzeige !== "name" && <ProfilAvatar fotoAdresse={person.fotoAdresse} initialen={initialenVon(person.name)} name="" />}
      {anzeige !== "bild" && <span className="truncate">{person.name}</span>}
    </>
  )

  if (!person.id) return <span className={cn("inline-flex min-w-0 items-center gap-2", className)}>{inhalt}</span>

  function oeffnen() {
    const id = person.id
    if (!id) return
    starten(async () => {
      const geladen = await mitgliedProfilLaden(id)
      if (geladen) setMitglied(geladen)
      else setWeg(true)
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={oeffnen}
        disabled={laedt}
        aria-busy={laedt}
        title={`Profil von ${person.name}`}
        className={cn(
          "inline-flex min-w-0 items-center gap-2 rounded-full text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70",
          className
        )}
      >
        {inhalt}
      </button>
      {laedt && (
        <span role="status" className="sr-only">
          Profil wird geladen …
        </span>
      )}
      <MitgliedDialog mitglied={mitglied} ichId={ichId} onSchliessen={() => setMitglied(null)} />
      <Dialog open={weg} onOpenChange={setWeg}>
        <DialogContent>
          <DialogTitle className="pr-12">Profil nicht verfügbar</DialogTitle>
          <DialogDescription>Dieses Profil ist nicht mehr verfügbar.</DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  )
}

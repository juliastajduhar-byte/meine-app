"use client"

import * as React from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { abmelden } from "@/lib/supabase/abmelden"
import { kontoLoeschenAktion, type FormularZustand } from "./konto.actions"
import { Meldung } from "./formular-teile"

const kachel = "flex min-h-[190px] flex-col justify-between gap-5 rounded-lg p-6"

export function KontoEinstellungen() {
  const [loeschZustand, loeschen, loescht] = React.useActionState(kontoLoeschenAktion, { status: "leer" } as FormularZustand)

  return (
    <div className="grid gap-4">
      {loeschZustand.status === "fehler" && loeschZustand.meldung && <Meldung art="fehler">{loeschZustand.meldung}</Meldung>}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 md:grid-cols-3">
        <section aria-labelledby="daten-titel" className={`${kachel} bg-muted`}>
          <div>
            <h2 id="daten-titel" className="text-sm font-semibold uppercase">Meine Daten</h2>
            <p className="mt-1.5 text-sm opacity-85">Alles, was wir über dich gespeichert haben, als Datei.</p>
          </div>
          <Button asChild variant="contrast" className="self-start">
            <a href="/konto/export" download>
              Herunterladen
              <PfeilPunkt />
            </a>
          </Button>
        </section>

        <section aria-labelledby="abmelden-titel" className={`${kachel} bg-foreground text-background`}>
          <div>
            <h2 id="abmelden-titel" className="text-sm font-semibold uppercase">Abmelden</h2>
            <p className="mt-1.5 text-sm opacity-85">Beendet deine Sitzung auf diesem Gerät.</p>
          </div>
          <form action={abmelden} method="POST">
            <Button type="submit">
              Abmelden
              <PfeilPunkt />
            </Button>
          </form>
        </section>

        <section aria-labelledby="loeschen-titel" className={`${kachel} bg-primary text-primary-foreground`}>
          <div>
            <h2 id="loeschen-titel" className="text-sm font-semibold uppercase">Konto löschen</h2>
            <p className="mt-1.5 text-sm opacity-90">
              Löscht dein Konto und alle Daten sofort. Das lässt sich nicht rückgängig machen.
            </p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="contrast" className="self-start" disabled={loescht}>
                Konto löschen
                <PfeilPunkt />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Konto wirklich löschen?</AlertDialogTitle>
                <AlertDialogDescription>
                  Dein Konto, dein Profil und alle deine Daten werden sofort gelöscht. Das lässt sich nicht
                  rückgängig machen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              {/* A plain submit button: AlertDialogAction would close the dialog on click and remove the
                  form before the browser sends it. The page redirects once the account is gone. */}
              <form action={loeschen} method="POST">
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={loescht}>Abbrechen</AlertDialogCancel>
                  <Button type="submit" disabled={loescht}>
                    {loescht ? "Wird gelöscht …" : "Endgültig löschen"}
                  </Button>
                </AlertDialogFooter>
              </form>
            </AlertDialogContent>
          </AlertDialog>
        </section>
      </div>
    </div>
  )
}

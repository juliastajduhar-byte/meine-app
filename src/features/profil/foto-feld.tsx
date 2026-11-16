"use client"

import * as React from "react"
import { Meldung } from "@/components/formular-teile"
import { ProfilAvatar } from "@/components/profil-avatar"
import { Button } from "@/components/ui/button"
import { fotoEntfernen, fotoHochladen, type ProfilZustand } from "./profil.actions"
import { ERLAUBTE_BILDTYPEN, MAX_FOTO_BYTES, MELDUNGEN_PROFIL } from "./profil.schema"

// The voluntary profile photo (AC-11, AC-12, AC-15). Saved on its own, right after choosing it.
export function FotoFeld({ fotoAdresse, initialen }: { fotoAdresse: string | null; initialen: string }) {
  const [zustand, hochladen, laedt] = React.useActionState(fotoHochladen, { status: "leer" } as ProfilZustand)
  const [entfernt, entfernen, entfernt_laeuft] = React.useActionState(
    async () => fotoEntfernen(),
    { status: "leer" } as ProfilZustand
  )
  const [hinweis, setHinweis] = React.useState<string | null>(null)
  const datei = React.useRef<HTMLInputElement>(null)

  // The newest answer decides which picture and which message are shown.
  const [aktuell, setAktuell] = React.useState(fotoAdresse)
  const [letzte, setLetzte] = React.useState<ProfilZustand>({ status: "leer" })
  React.useEffect(() => {
    if (zustand.status === "leer") return
    setLetzte(zustand)
    if (zustand.status === "erfolg") setAktuell(zustand.fotoAdresse ?? null)
  }, [zustand])
  React.useEffect(() => {
    if (entfernt.status === "leer") return
    setLetzte(entfernt)
    if (entfernt.status === "erfolg") setAktuell(null)
  }, [entfernt])
  const fehler = hinweis ?? (letzte.status === "fehler" ? letzte.meldung : undefined)
  const beschaeftigt = laedt || entfernt_laeuft

  function gewaehlt(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ""
    if (!f) return
    // EC-6: checked right here, so nobody waits for an upload that cannot work.
    if (f.size > MAX_FOTO_BYTES || !(ERLAUBTE_BILDTYPEN as readonly string[]).includes(f.type)) {
      setHinweis(MELDUNGEN_PROFIL.foto)
      return
    }
    setHinweis(null)
    const daten = new FormData()
    daten.append("foto", f)
    React.startTransition(() => hochladen(daten))
  }

  return (
    <section aria-labelledby="foto-titel" className="grid gap-4 rounded-lg bg-muted p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
      <ProfilAvatar fotoAdresse={aktuell} initialen={initialen} name="" groesse="gross" className={beschaeftigt ? "opacity-60" : undefined} />
      <div className="grid gap-3">
        <div>
          <h2 id="foto-titel" className="text-xs font-semibold uppercase tracking-wide">
            Profilfoto <span className="font-normal normal-case text-muted-foreground">(freiwillig)</span>
          </h2>
          <p id="foto-hinweis" className="mt-1 text-sm text-muted-foreground">
            Nur ein Foto von dir selbst. JPG, PNG oder WebP bis 5 MB. Sehen nur eingeloggte Mitglieder.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={datei}
            id="foto"
            type="file"
            accept={ERLAUBTE_BILDTYPEN.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-describedby="foto-hinweis"
            onChange={gewaehlt}
          />
          <Button type="button" variant="contrast" disabled={beschaeftigt} onClick={() => datei.current?.click()}>
            {laedt ? "Wird hochgeladen …" : aktuell ? "Foto ändern" : "Foto wählen"}
          </Button>
          {aktuell && (
            <form action={entfernen}>
              <Button type="submit" variant="outline" disabled={beschaeftigt}>
                {entfernt_laeuft ? "Wird entfernt …" : "Foto entfernen"}
              </Button>
            </form>
          )}
        </div>
        {fehler && <Meldung art="fehler">{fehler} Bitte versuch es erneut.</Meldung>}
        {!fehler && letzte.status === "erfolg" && (
          <p role="status" className="text-sm">
            {letzte.meldung}
          </p>
        )}
      </div>
    </section>
  )
}

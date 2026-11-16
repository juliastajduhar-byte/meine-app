"use client"

import * as React from "react"
import { Meldung } from "@/components/formular-teile"
import { ProfilAvatar } from "@/components/profil-avatar"
import { Button } from "@/components/ui/button"
import { fotoEntfernen, fotoHochladen, type ProfilZustand } from "./profil.actions"
import { ERLAUBTE_BILDTYPEN, MAX_FOTO_BYTES, MELDUNGEN_PROFIL } from "./profil.schema"

// The voluntary profile photo (AC-11, AC-12, AC-15). Saved on its own, right after choosing it.
export function FotoFeld({ fotoAdresse, initialen }: { fotoAdresse: string | null; initialen: string }) {
  // One state for both actions, so the newest answer decides the picture and the message.
  // A failed action keeps the picture that was there before (EC-8).
  const [zustand, ausfuehren, laeuft] = React.useActionState(
    async (vorher: ProfilZustand, daten: FormData): Promise<ProfilZustand> => {
      const antwort = daten.get("aktion") === "entfernen" ? await fotoEntfernen() : await fotoHochladen(vorher, daten)
      return antwort.status === "erfolg" ? antwort : { ...antwort, fotoAdresse: vorher.fotoAdresse }
    },
    { status: "leer", fotoAdresse } as ProfilZustand
  )
  const [vorgang, setVorgang] = React.useState<"hochladen" | "entfernen">("hochladen")
  const [hinweis, setHinweis] = React.useState<string | null>(null)
  const datei = React.useRef<HTMLInputElement>(null)

  const aktuell = zustand.fotoAdresse ?? null
  const fehler = hinweis ?? (zustand.status === "fehler" ? zustand.meldung : undefined)
  const laedt = laeuft && vorgang === "hochladen"
  const entfernt_laeuft = laeuft && vorgang === "entfernen"
  const beschaeftigt = laeuft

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
    setVorgang("hochladen")
    const daten = new FormData()
    daten.append("foto", f)
    React.startTransition(() => ausfuehren(daten))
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
            <form action={ausfuehren} onSubmit={() => setVorgang("entfernen")}>
              <input type="hidden" name="aktion" value="entfernen" />
              <Button type="submit" variant="outline" disabled={beschaeftigt}>
                {entfernt_laeuft ? "Wird entfernt …" : "Foto entfernen"}
              </Button>
            </form>
          )}
        </div>
        {fehler && <Meldung art="fehler">{fehler} Bitte versuch es erneut.</Meldung>}
        {!fehler && zustand.status === "erfolg" && (
          <p role="status" className="text-sm">
            {zustand.meldung}
          </p>
        )}
      </div>
    </section>
  )
}

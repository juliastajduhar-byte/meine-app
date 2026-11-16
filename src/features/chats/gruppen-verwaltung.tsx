"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Settings } from "lucide-react"
import { beschreibung as beschreibungVon, Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { ProfilAvatar } from "@/components/profil-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { anfrageBeantworten, gruppeBearbeiten, zumVerwalterMachen, type ChatZustand } from "./chats.actions"
import type { Verwaltung } from "./chats.data"
import { KATEGORIE_NAMEN } from "./chats.rules"
import { KATEGORIEN, type Kategorie } from "./chats.schema"

function initialenVon(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((t) => t.charAt(0))
    .join("")
    .toUpperCase()
}

// AC-20, AC-22, EC-11: for admins – requests, members, name/description/category.
export function GruppenVerwaltung({
  chatId,
  gruppe,
  verwaltung,
}: {
  chatId: string
  gruppe: { name: string; beschreibung: string | null; kategorie: Kategorie }
  verwaltung: Verwaltung
}) {
  const router = useRouter()
  const [laeuft, starten] = React.useTransition()
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [zustand, speichern, speichert] = React.useActionState(gruppeBearbeiten.bind(null, chatId), { status: "leer" } as ChatZustand)
  const feldFehler = zustand.feldFehler ?? {}

  function aufruf(aktion: () => Promise<ChatZustand>) {
    setFehler(null)
    starten(async () => {
      const antwort = await aktion()
      if (antwort.status === "fehler") setFehler(antwort.meldung ?? null)
      router.refresh()
    })
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          aria-label={`Gruppe verwalten${verwaltung.anfragen.length ? `, ${verwaltung.anfragen.length} offene Anfragen` : ""}`}
        >
          <Settings aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Gruppe verwalten</span>
          {verwaltung.anfragen.length > 0 && (
            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
              {verwaltung.anfragen.length}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="grid w-full content-start gap-6 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Gruppe verwalten</SheetTitle>
          <SheetDescription>Anfragen beantworten, Verwalter:innen bestimmen und die Gruppe bearbeiten.</SheetDescription>
        </SheetHeader>

        {fehler && <Meldung art="fehler">{fehler}</Meldung>}

        <section aria-labelledby="anfragen-titel" className="grid gap-2">
          <h3 id="anfragen-titel" className="text-xs font-semibold uppercase tracking-wide">
            Anfragen ({verwaltung.anfragen.length})
          </h3>
          {verwaltung.anfragen.length === 0 ? (
            <p className="text-sm text-muted-foreground">Gerade keine offenen Anfragen.</p>
          ) : (
            <ul className="grid gap-2">
              {verwaltung.anfragen.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-muted p-2.5">
                  <ProfilAvatar fotoAdresse={p.fotoAdresse} initialen={initialenVon(p.name)} name="" />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.name}</span>
                  <Button type="button" size="sm" disabled={laeuft} aria-label={`Annehmen (${p.name})`} onClick={() => aufruf(() => anfrageBeantworten(chatId, p.id, true))}>
                    Annehmen
                  </Button>
                  <Button type="button" size="sm" variant="outline" disabled={laeuft} aria-label={`Ablehnen (${p.name})`} onClick={() => aufruf(() => anfrageBeantworten(chatId, p.id, false))}>
                    Ablehnen
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="mitglieder-titel" className="grid gap-2">
          <h3 id="mitglieder-titel" className="text-xs font-semibold uppercase tracking-wide">
            Mitglieder ({verwaltung.mitglieder.length})
          </h3>
          <ul className="grid gap-2">
            {verwaltung.mitglieder.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-lg p-2.5">
                <ProfilAvatar fotoAdresse={p.fotoAdresse} initialen={initialenVon(p.name)} name="" />
                <span className="min-w-0 flex-1 truncate text-sm">
                  <span className="font-semibold">{p.name}</span>
                  {p.verwalter && <span className="block text-xs text-muted-foreground">Verwalter:in</span>}
                </span>
                {!p.verwalter && (
                  <Button type="button" size="sm" variant="outline" disabled={laeuft} aria-label={`Zum Verwalter machen (${p.name})`} onClick={() => aufruf(() => zumVerwalterMachen(chatId, p.id))}>
                    Zum Verwalter machen
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="bearbeiten-titel" className="grid gap-3">
          <h3 id="bearbeiten-titel" className="text-xs font-semibold uppercase tracking-wide">
            Gruppe bearbeiten
          </h3>
          <form action={speichern} className="grid gap-4">
            {zustand.status === "erfolg" && <Meldung art="erfolg">{zustand.meldung}</Meldung>}
            {zustand.status === "fehler" && zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}
            <Feld id="g-name" label="Gruppenname" pflicht fehler={feldFehler.name}>
              <Input id="g-name" name="name" defaultValue={gruppe.name} maxLength={60} aria-describedby={beschreibungVon("g-name", feldFehler.name)} className={feldKlassen} />
            </Feld>
            <Feld id="g-beschreibung" label="Beschreibung" fehler={feldFehler.beschreibung}>
              <Textarea id="g-beschreibung" name="beschreibung" rows={3} maxLength={300} defaultValue={gruppe.beschreibung ?? ""} className="rounded-lg border-0 bg-muted px-5 py-3 shadow-none" />
            </Feld>
            <Feld id="g-kategorie" label="Kategorie" pflicht fehler={feldFehler.kategorie}>
              <select id="g-kategorie" name="kategorie" defaultValue={gruppe.kategorie} className={`${feldKlassen} w-full appearance-none`}>
                {KATEGORIEN.map((k) => (
                  <option key={k} value={k}>
                    {KATEGORIE_NAMEN[k]}
                  </option>
                ))}
              </select>
            </Feld>
            <Button type="submit" disabled={speichert} className="justify-self-start">
              {speichert ? "Wird gespeichert …" : "Speichern"}
            </Button>
          </form>
        </section>
      </SheetContent>
    </Sheet>
  )
}

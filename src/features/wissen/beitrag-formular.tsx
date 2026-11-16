"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bold, Heading2, Link2, List, ListOrdered } from "lucide-react"
import { beschreibung, Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { FormatierterText } from "./formatierter-text"
import { beitragSpeichern, type WissenZustand } from "./wissen.actions"
import { formatEinfuegen, THEMA_NAMEN, type Format } from "./wissen.rules"
import { MAX_TEXT, THEMEN, type Thema } from "./wissen.schema"

const WERKZEUGE: { format: Format; label: string; icon: typeof Bold }[] = [
  { format: "ueberschrift", label: "Zwischenüberschrift", icon: Heading2 },
  { format: "fett", label: "Fett", icon: Bold },
  { format: "liste", label: "Aufzählung", icon: List },
  { format: "nummern", label: "Nummerierte Liste", icon: ListOrdered },
  { format: "link", label: "Link einfügen", icon: Link2 },
]

const HINWEIS_TEXT = "Formatieren mit den Knöpfen oben; „Vorschau“ zeigt, wie es aussieht."

// AC-4, AC-5, AC-10 to AC-12, EC-1, EC-4, EC-5: write or edit a post. The text stays in the form
// on any error, and the client id makes a double submit one post.
export function BeitragFormular({
  beitrag,
}: {
  beitrag?: { id: string; titel: string; thema: Thema; text: string }
}) {
  const router = useRouter()
  const [zustand, speichern, speichert] = React.useActionState(beitragSpeichern.bind(null, beitrag?.id ?? null), { status: "leer" } as WissenZustand)
  const [titel, setTitel] = React.useState(beitrag?.titel ?? "")
  const [thema, setThema] = React.useState<string>(beitrag?.thema ?? "")
  const [text, setText] = React.useState(beitrag?.text ?? "")
  const [clientId] = React.useState(() => crypto.randomUUID())
  const [fragen, setFragen] = React.useState(false)
  const feld = React.useRef<HTMLTextAreaElement>(null)
  const fehler = zustand.feldFehler ?? {}
  const geaendert = titel !== (beitrag?.titel ?? "") || thema !== (beitrag?.thema ?? "") || text !== (beitrag?.text ?? "")
  const zurueck = beitrag ? `/wissen/${beitrag.id}` : "/wissen"

  function formatieren(format: Format) {
    const el = feld.current
    const start = el?.selectionStart ?? text.length
    const ende = el?.selectionEnd ?? text.length
    const neu = formatEinfuegen(text, start, ende, format)
    setText(neu.text)
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(neu.start, neu.ende)
    })
  }

  return (
    <form action={speichern} noValidate className="grid gap-6">
      <input type="hidden" name="clientId" value={clientId} />
      {zustand.status === "fehler" && zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}
      <p className="text-sm text-muted-foreground">
        Pflichtfelder sind mit <span className="text-primary">*</span> markiert.
      </p>

      <Feld id="titel" label="Titel" pflicht fehler={fehler.titel}>
        <Input
          id="titel"
          name="titel"
          value={titel}
          maxLength={120}
          onChange={(e) => setTitel(e.target.value)}
          placeholder="z. B. Mein Weg vom Praxissemester in die Agentur"
          aria-required
          aria-invalid={Boolean(fehler.titel)}
          aria-describedby={beschreibung("titel", fehler.titel)}
          className={feldKlassen}
        />
      </Feld>

      <Feld id="thema" label="Thema" pflicht fehler={fehler.thema}>
        <select
          id="thema"
          name="thema"
          value={thema}
          onChange={(e) => setThema(e.target.value)}
          aria-required
          aria-invalid={Boolean(fehler.thema)}
          aria-describedby={beschreibung("thema", fehler.thema)}
          className={`${feldKlassen} w-full appearance-none`}
        >
          <option value="" disabled>
            Bitte wählen
          </option>
          {THEMEN.map((t) => (
            <option key={t} value={t}>
              {THEMA_NAMEN[t]}
            </option>
          ))}
        </select>
      </Feld>

      <div className="grid gap-2">
        <span id="text-label" className="text-xs font-semibold uppercase tracking-wide">
          Text<span className="text-primary" aria-hidden="true"> *</span>
        </span>
        <Tabs defaultValue="schreiben" className="grid gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="toolbar" aria-label="Text formatieren" className="flex flex-wrap gap-1">
              {WERKZEUGE.map(({ format, label, icon: Icon }) => (
                <Button key={format} type="button" variant="outline" size="icon" title={label} className="size-9 rounded-lg" onClick={() => formatieren(format)}>
                  <Icon aria-hidden="true" className="size-4" />
                  <span className="sr-only">{label}</span>
                </Button>
              ))}
            </div>
            <TabsList>
              <TabsTrigger value="schreiben">Schreiben</TabsTrigger>
              <TabsTrigger value="vorschau">Vorschau</TabsTrigger>
            </TabsList>
          </div>
          {/* The text is submitted from here even while the preview tab is shown. */}
          <TabsContent value="schreiben" forceMount className="data-[state=inactive]:hidden">
            <Textarea
              ref={feld}
              id="text"
              name="text"
              rows={16}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={"## Wie alles anfing\nErzähl von deinem Weg, deinen Tipps oder einem Tool …\n\n- Ein Punkt\n- Noch einer"}
              aria-labelledby="text-label"
              aria-required
              aria-invalid={Boolean(fehler.text)}
              aria-describedby={cn(beschreibung("text", fehler.text, HINWEIS_TEXT), "text-zaehler")}
              className="rounded-lg border-0 bg-muted px-5 py-4 font-mono text-[15px] leading-relaxed shadow-none focus-visible:bg-background focus-visible:ring-[1.5px] focus-visible:ring-foreground focus-visible:ring-offset-0"
            />
          </TabsContent>
          <TabsContent value="vorschau" className="min-h-64 rounded-lg border border-border p-5">
            {text.trim() ? <FormatierterText text={text} /> : <p className="text-muted-foreground">Noch nichts geschrieben.</p>}
          </TabsContent>
        </Tabs>
        {fehler.text ? (
          <p id="text-fehler" className="pl-5 text-sm font-medium text-primary-hover">
            {fehler.text}
          </p>
        ) : (
          <p id="text-hinweis" className="pl-5 text-sm text-muted-foreground">
            {HINWEIS_TEXT}
          </p>
        )}
        {/* EC-4 */}
        <p id="text-zaehler" aria-live="polite" className={cn("pl-5 text-xs", text.length > MAX_TEXT ? "font-semibold text-primary-hover" : "text-muted-foreground", text.length < 9000 && "sr-only")}>
          {text.length.toLocaleString("de-DE")} / {MAX_TEXT.toLocaleString("de-DE")} Zeichen
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={speichert}>
          {speichert ? "Wird gespeichert …" : beitrag ? "Speichern" : "Veröffentlichen"}
          <PfeilPunkt />
        </Button>
        <Button type="button" variant="outline" onClick={() => (geaendert ? setFragen(true) : router.push(zurueck))}>
          Abbrechen
        </Button>
      </div>

      <AlertDialog open={fragen} onOpenChange={setFragen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>Was du geschrieben hast, wird nicht gespeichert.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Weiter schreiben</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Link href={zurueck}>Verwerfen</Link>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  )
}

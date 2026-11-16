"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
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
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { InteressenFeld } from "./interessen-feld"
import { profilSpeichern, type ProfilZustand } from "./profil.actions"
import type { Profil } from "./profil.rules"
import { profilEingabe, type ProfilDaten, type ProfilFormularWerte } from "./profil.schema"

const MAX_KURZ = 500
const HINWEIS_KURZ = "Bitte keine sensiblen Angaben wie Gesundheit oder Religion."
const HINWEIS_STADT = "Nur die Stadt, keine Adresse."

function startwerte(p: Profil | null): ProfilFormularWerte {
  return {
    vorname: p?.vorname ?? "",
    nachname: p?.nachname ?? "",
    studiengang: (p?.studiengang ?? "") as ProfilFormularWerte["studiengang"],
    abschlussjahr: p?.abschlussjahr ? String(p.abschlussjahr) : "",
    beruf: p?.beruf ?? "",
    stadt: p?.stadt ?? "",
    kurzvorstellung: p?.kurzvorstellung ?? "",
    interessen: p?.interessen ?? [],
    linkedin: p?.linkedin ?? "",
    stadtSichtbar: p?.stadtSichtbar ?? false,
    berufSichtbar: p?.berufSichtbar ?? true,
    linkedinSichtbar: p?.linkedinSichtbar ?? true,
  }
}

function alsFormData(w: ProfilFormularWerte) {
  const daten = new FormData()
  for (const name of ["vorname", "nachname", "studiengang", "abschlussjahr", "beruf", "stadt", "kurzvorstellung", "linkedin"] as const) {
    daten.append(name, String(w[name] ?? ""))
  }
  for (const i of w.interessen) daten.append("interessen", i)
  for (const name of ["stadtSichtbar", "berufSichtbar", "linkedinSichtbar"] as const) {
    if (w[name]) daten.append(name, "on")
  }
  return daten
}

// The profile form (AC-2 to AC-7, AC-15). Checked while typing, again on the server.
export function ProfilFormular({ profil }: { profil: Profil | null }) {
  const router = useRouter()
  const [zustand, speichern, speichert] = React.useActionState(profilSpeichern, { status: "leer" } as ProfilZustand)
  const [abbrechenFragen, setAbbrechenFragen] = React.useState(false)
  const form = useForm<ProfilFormularWerte, unknown, ProfilDaten>({
    resolver: zodResolver(profilEingabe),
    mode: "onTouched",
    defaultValues: startwerte(profil),
  })
  const { errors, isDirty } = form.formState
  const fehler = (feld: keyof ProfilFormularWerte) => errors[feld]?.message ?? zustand.feldFehler?.[feld]
  const kurzLaenge = useWatch({ control: form.control, name: "kurzvorstellung" })?.length ?? 0

  function abbrechen() {
    // AC-5: leave without saving; ask first when something was changed.
    if (isDirty) setAbbrechenFragen(true)
    else router.push("/profil")
  }

  function textfeld(
    name: "vorname" | "nachname" | "abschlussjahr" | "beruf" | "stadt" | "linkedin",
    label: string,
    beispiel: string,
    extra: { pflicht?: boolean; hinweis?: string; autoComplete?: string; inputMode?: "numeric" | "url" } = {}
  ) {
    return (
      <Feld id={name} label={label} pflicht={extra.pflicht} hinweis={extra.hinweis} fehler={fehler(name)}>
        <Input
          id={name}
          placeholder={beispiel}
          autoComplete={extra.autoComplete ?? "off"}
          inputMode={extra.inputMode}
          aria-required={extra.pflicht || undefined}
          aria-invalid={Boolean(fehler(name))}
          aria-describedby={beschreibung(name, fehler(name), extra.hinweis)}
          className={feldKlassen}
          {...form.register(name)}
        />
      </Feld>
    )
  }

  function sichtbar(name: "stadtSichtbar" | "berufSichtbar" | "linkedinSichtbar", wofuer: string) {
    return (
      <Controller
        control={form.control}
        name={name}
        render={({ field }) => (
          <div className="flex items-center gap-2 pl-5">
            <Switch id={name} checked={field.value} onCheckedChange={field.onChange} />
            <Label htmlFor={name} className="text-sm font-normal">
              {wofuer} für Mitglieder sichtbar
            </Label>
          </div>
        )}
      />
    )
  }

  return (
    <form
      noValidate
      className="grid gap-6"
      onSubmit={form.handleSubmit(() => {
        React.startTransition(() => speichern(alsFormData(form.getValues())))
      })}
    >
      {zustand.status === "fehler" && zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}
      <p className="text-sm text-muted-foreground">
        Pflichtfelder sind mit <span className="text-primary">*</span> markiert.
      </p>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
        {textfeld("vorname", "Vorname", "z. B. Lea", { pflicht: true, autoComplete: "given-name" })}
        {textfeld("nachname", "Nachname", "z. B. Weber", { pflicht: true, autoComplete: "family-name" })}

        <fieldset className="grid gap-2" aria-describedby={fehler("studiengang") ? "studiengang-fehler" : undefined}>
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wide">
            Studiengang<span className="text-primary" aria-hidden="true"> *</span>
          </legend>
          <Controller
            control={form.control}
            name="studiengang"
            render={({ field }) => (
              <RadioGroup value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} aria-required className="flex gap-2">
                {(["MMK", "MPG"] as const).map((s) => (
                  <Label
                    key={s}
                    htmlFor={`studiengang-${s}`}
                    className={cn(
                      "flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-muted px-5 text-base font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                      field.value === s && "bg-foreground text-background"
                    )}
                  >
                    <RadioGroupItem id={`studiengang-${s}`} value={s} className="border-current text-current" />
                    {s}
                  </Label>
                ))}
              </RadioGroup>
            )}
          />
          {fehler("studiengang") && (
            <p id="studiengang-fehler" className="pl-5 text-sm font-medium text-primary-hover">
              {fehler("studiengang")}
            </p>
          )}
        </fieldset>

        {textfeld("abschlussjahr", "Abschlussjahr", "z. B. 2024", {
          pflicht: true,
          inputMode: "numeric",
          hinweis: "Noch im Studium? Dann dein voraussichtliches Jahr.",
        })}

        <div className="grid content-start gap-2">
          {textfeld("beruf", "Beruf / Firma", "z. B. Social Media Managerin bei Agentur X", { autoComplete: "organization-title" })}
          {sichtbar("berufSichtbar", "Beruf/Firma")}
        </div>
        <div className="grid content-start gap-2">
          {textfeld("stadt", "Stadt", "z. B. Mannheim", { hinweis: HINWEIS_STADT, autoComplete: "address-level2" })}
          {sichtbar("stadtSichtbar", "Stadt")}
        </div>
      </div>

      <Feld id="kurzvorstellung" label="Kurzvorstellung" hinweis={HINWEIS_KURZ} fehler={fehler("kurzvorstellung")}>
        <Textarea
          id="kurzvorstellung"
          rows={5}
          placeholder="z. B. Ich arbeite im Bereich Social Media und freue mich über Austausch zu Kampagnen."
          aria-invalid={Boolean(fehler("kurzvorstellung"))}
          aria-describedby={cn(beschreibung("kurzvorstellung", fehler("kurzvorstellung"), HINWEIS_KURZ), "kurz-zaehler")}
          className="rounded-lg border-0 bg-muted px-5 py-4 text-base shadow-none focus-visible:bg-background focus-visible:ring-[1.5px] focus-visible:ring-foreground focus-visible:ring-offset-0 aria-invalid:bg-background aria-invalid:ring-[1.5px] aria-invalid:ring-primary"
          {...form.register("kurzvorstellung")}
        />
        {/* EC-3 */}
        <p id="kurz-zaehler" aria-live="polite" className={cn("pl-5 text-xs", kurzLaenge > MAX_KURZ ? "font-semibold text-primary-hover" : "text-muted-foreground")}>
          {kurzLaenge} / {MAX_KURZ} Zeichen
        </p>
      </Feld>

      <Feld id="interessen" label="Interessen" hinweis="Bis zu 10 Schlagworte." fehler={fehler("interessen")}>
        <Controller
          control={form.control}
          name="interessen"
          render={({ field }) => (
            <InteressenFeld
              id="interessen"
              wert={field.value}
              onChange={field.onChange}
              ungueltig={Boolean(fehler("interessen"))}
              beschriebenVon={beschreibung("interessen", fehler("interessen"), "Bis zu 10 Schlagworte.")}
            />
          )}
        />
      </Feld>

      <div className="grid gap-2">
        {textfeld("linkedin", "LinkedIn", "z. B. https://www.linkedin.com/in/lea-weber", { inputMode: "url" })}
        {sichtbar("linkedinSichtbar", "LinkedIn")}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={speichert}>
          {speichert ? "Wird gespeichert …" : "Speichern"}
          <PfeilPunkt />
        </Button>
        <Button type="button" variant="outline" onClick={abbrechen}>
          Abbrechen
        </Button>
      </div>

      <AlertDialog open={abbrechenFragen} onOpenChange={setAbbrechenFragen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>Was du geändert hast, wird nicht gespeichert.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Weiter bearbeiten</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push("/profil")}>Verwerfen</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  )
}

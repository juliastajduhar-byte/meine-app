"use client"

import * as React from "react"
import { X } from "lucide-react"
import { feldKlassen } from "@/components/formular-teile"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { interessenBereinigen, MAX_INTERESSEN } from "./profil.rules"

// Free tags (AC-2): type a word, Enter or comma adds it, the × removes it again.
export function InteressenFeld({
  id,
  wert,
  onChange,
  beschriebenVon,
  ungueltig,
}: {
  id: string
  wert: string[]
  onChange: (liste: string[]) => void
  beschriebenVon?: string
  ungueltig?: boolean
}) {
  const [eingabe, setEingabe] = React.useState("")
  const voll = wert.length >= MAX_INTERESSEN

  function hinzufuegen() {
    if (!eingabe.trim()) return
    onChange(interessenBereinigen([...wert, eingabe]))
    setEingabe("")
  }

  return (
    <div className="grid gap-2">
      {wert.length > 0 && (
        <ul aria-label="Deine Interessen" className="flex flex-wrap gap-1.5">
          {wert.map((i) => (
            <li key={i} className="flex h-8 items-center gap-1.5 rounded-full bg-muted pl-4 pr-1.5 text-sm leading-none">
              {i}
              <button
                type="button"
                onClick={() => onChange(wert.filter((w) => w !== i))}
                className="grid size-6 place-items-center rounded-full hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X aria-hidden="true" className="size-3.5" />
                <span className="sr-only">{i} entfernen</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Input
        id={id}
        value={eingabe}
        disabled={voll}
        placeholder={voll ? "Maximal 10 Interessen" : "z. B. Social Media – mit Enter hinzufügen"}
        aria-describedby={beschriebenVon}
        aria-invalid={ungueltig}
        className={cn(feldKlassen, "px-6")}
        onChange={(e) => setEingabe(e.target.value)}
        onBlur={hinzufuegen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault()
            hinzufuegen()
          }
        }}
      />
    </div>
  )
}

import { MessageCircle, Users, UsersRound } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Kennzahlen as KennzahlWerte } from "./dashboard.demo"
import { kennzahlText } from "./dashboard.rules"

// AC-10: three numbers side by side (stacked on phones), each with icon and label.
const FELDER = [
  { schluessel: "aktiveChats", label: "Aktive Chats", icon: MessageCircle, flaeche: "bg-accent" },
  { schluessel: "gruppenchats", label: "Gruppenchats", icon: UsersRound, flaeche: "bg-muted" },
  { schluessel: "mitglieder", label: "Mitglieder im Netzwerk", icon: Users, flaeche: "border border-border bg-background" },
] as const

export function Kennzahlen({ werte, demo }: { werte: KennzahlWerte; demo: boolean }) {
  return (
    <section aria-labelledby="kennzahlen-titel" className="grid gap-3">
      <div className="flex items-center justify-between gap-4">
        <h2 id="kennzahlen-titel" className="sr-only">
          Deine Zahlen
        </h2>
        {/* AC-12: example numbers are never mistaken for real ones. */}
        {demo && (
          <Badge variant="demo" className="ml-auto">
            Demo
          </Badge>
        )}
      </div>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5 sm:grid-cols-3">
        {FELDER.map(({ schluessel, label, icon: Icon, flaeche }) => (
          <li key={schluessel} className={cn("flex items-center gap-4 rounded-lg p-5", flaeche)}>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-background/70">
              <Icon aria-hidden="true" className="size-5 text-primary" />
            </span>
            <span className="grid">
              <span className="display text-[40px] leading-none">{kennzahlText(werte[schluessel])}</span>
              <span className="mt-1 text-sm text-muted-foreground">{label}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

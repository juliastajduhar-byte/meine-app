import { UsersRound } from "lucide-react"
import { Kachel } from "@/components/kachel"
import { LeerZustand } from "@/components/seitenmuster"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { Neuigkeit } from "./dashboard.demo"
import { initialen, relativeZeit } from "./dashboard.rules"

const HOECHSTENS = 5

// AC-11: what is happening in the network, newest first. Entries are not links (AC-12).
export function Neuigkeiten({ eintraege, demo, jetzt }: { eintraege: Neuigkeit[]; demo: boolean; jetzt: Date }) {
  return (
    <Kachel ton="weiss" className="grid gap-4 p-5 md:p-6">
      <section aria-labelledby="neuigkeiten-titel" className="grid gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="neuigkeiten-titel" className="text-lg font-semibold">
            Neuigkeiten aus dem Netzwerk
          </h2>
          {demo && <Badge variant="demo">Demo</Badge>}
        </div>
        {eintraege.length === 0 ? (
          // AC-13
          <LeerZustand
            text="Noch ist es ruhig im Netzwerk. Finde Leute aus deinem Jahrgang."
            aktion={{ label: "Mitglieder finden", href: "/dashboard/mitglieder" }}
          />
        ) : (
          <ul className="divide-y divide-border">
            {eintraege.slice(0, HOECHSTENS).map((e) => (
              <li key={e.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <Avatar>
                  <AvatarFallback className={e.istGruppe ? "bg-accent" : undefined}>
                    {e.istGruppe ? (
                      <UsersRound aria-hidden="true" className="size-4 text-primary" />
                    ) : (
                      <span aria-hidden="true" className="text-xs font-semibold">
                        {initialen(e.wer)}
                      </span>
                    )}
                  </AvatarFallback>
                </Avatar>
                <p className="min-w-0 text-sm">
                  <b className="font-semibold">{e.wer}</b> {e.was}
                  <time dateTime={e.zeitpunkt.toISOString()} className="mt-0.5 block text-xs text-muted-foreground">
                    {relativeZeit(e.zeitpunkt, jetzt)}
                  </time>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Kachel>
  )
}

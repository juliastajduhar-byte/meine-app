import Link from "next/link"
import { UsersRound } from "lucide-react"
import { Kachel } from "@/components/kachel"
import { ProfilAvatar } from "@/components/profil-avatar"
import { LeerZustand } from "@/components/seitenmuster"
import type { ChatEintrag } from "@/features/chats/chats.data"
import { vorschauText } from "@/features/chats/chats.rules"
import { cn } from "@/lib/utils"
import { relativeZeit } from "./dashboard.rules"

export const VORSCHAU_ANZAHL = 3

function initialenVon(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((t) => t.charAt(0))
    .join("")
    .toUpperCase()
}

/** Unread first, then the newest – the chats worth opening now. */
export function offeneChats(chats: ChatEintrag[]): ChatEintrag[] {
  const ungelesen = chats.filter((c) => c.ungelesen && !c.stumm)
  const rest = chats.filter((c) => !(c.ungelesen && !c.stumm))
  return [...ungelesen, ...rest].slice(0, VORSCHAU_ANZAHL)
}

// AC-15: a small preview of the member's open chats on the overview, each one click from the chat.
export function ChatVorschau({ chats, jetzt }: { chats: ChatEintrag[]; jetzt: Date }) {
  const auswahl = offeneChats(chats)
  return (
    <Kachel ton="weiss" className="grid gap-3 p-5 md:p-6">
      <section aria-labelledby="chat-vorschau-titel" className="grid gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 id="chat-vorschau-titel" className="text-lg font-semibold">
            Deine Chats
          </h2>
          {chats.length > 0 && (
            <Link href="/dashboard/chats" className="text-sm font-medium underline underline-offset-4 hover:text-primary">
              Alle Chats
            </Link>
          )}
        </div>
        {auswahl.length === 0 ? (
          <LeerZustand
            text="Noch keine Chats. Finde Leute aus deinem Jahrgang und schreib ihnen."
            aktion={{ label: "Mitglieder finden", href: "/dashboard/mitglieder" }}
          />
        ) : (
          <ul className="grid gap-1">
            {auswahl.map((c) => {
              const neu = c.ungelesen && !c.stumm
              return (
                <li key={c.id}>
                  <Link
                    href={c.art === "gruppe" ? `/dashboard/gruppenchats/${c.id}` : `/dashboard/chats/${c.id}`}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg p-2.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {c.art === "gruppe" ? (
                      <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-accent">
                        <UsersRound className="size-4 text-primary" />
                      </span>
                    ) : (
                      <ProfilAvatar fotoAdresse={c.fotoAdresse} initialen={initialenVon(c.name)} name="" />
                    )}
                    <span className="min-w-0">
                      <span className={cn("block truncate text-sm", neu ? "font-bold" : "font-semibold")}>{c.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{vorschauText(c.letzteNachricht, c.vonMir)}</span>
                    </span>
                    <span className="grid justify-items-end gap-1 text-xs text-muted-foreground">
                      {c.letzteNachrichtAm && <time dateTime={c.letzteNachrichtAm}>{relativeZeit(new Date(c.letzteNachrichtAm), jetzt)}</time>}
                      {neu && (
                        <span className="size-2.5 rounded-full bg-primary">
                          <span className="sr-only">ungelesen</span>
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </Kachel>
  )
}

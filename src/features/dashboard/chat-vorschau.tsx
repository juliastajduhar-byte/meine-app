import Link from "next/link"
import { UsersRound } from "lucide-react"
import { Kachel } from "@/components/kachel"
import { ProfilAvatar } from "@/components/profil-avatar"
import { LeerZustand } from "@/components/seitenmuster"
import type { ChatEintrag } from "@/features/chats/chats.data"
import { vorschauText } from "@/features/chats/chats.rules"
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

/** Chats with unread messages, newest first; muted chats do not count (PROJ-7 AC-11). */
export function ungeleseneChats(chats: ChatEintrag[]): ChatEintrag[] {
  return chats.filter((c) => c.ungelesen && !c.stumm)
}

/** "Du hast 2 ungelesene Chats." */
export function zusammenfassung(anzahl: number): string {
  if (anzahl === 0) return "Du hast keine ungelesenen Nachrichten."
  return anzahl === 1 ? "Du hast 1 ungelesenen Chat." : `Du hast ${anzahl} ungelesene Chats.`
}

/** "Ungelesene Nachricht von Lisa Müller" or "… in MMK Jahrgang 2023" for groups. */
export function zeilenTitel(c: Pick<ChatEintrag, "art" | "name">): string {
  return c.art === "gruppe" ? `Ungelesene Nachricht in ${c.name}` : `Ungelesene Nachricht von ${c.name}`
}

// AC-15: the member's unread chats on the overview, each one click from the chat.
export function ChatVorschau({ chats, jetzt }: { chats: ChatEintrag[]; jetzt: Date }) {
  const alle = ungeleseneChats(chats)
  const auswahl = alle.slice(0, VORSCHAU_ANZAHL)
  return (
    <Kachel ton="weiss" className="grid gap-3 p-5 md:p-6">
      <section aria-labelledby="chat-vorschau-titel" className="grid gap-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="chat-vorschau-titel" className="text-lg font-semibold">
              Deine ungelesenen Chats
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{zusammenfassung(alle.length)}</p>
          </div>
          {chats.length > 0 && (
            <Link href="/dashboard/chats" className="shrink-0 text-sm font-medium underline underline-offset-4 hover:text-primary">
              Alle Chats
            </Link>
          )}
        </div>
        {auswahl.length === 0 ? (
          chats.length === 0 ? (
            <LeerZustand
              text="Noch keine Chats. Finde Leute aus deinem Jahrgang und schreib ihnen."
              aktion={{ label: "Mitglieder finden", href: "/dashboard/mitglieder" }}
            />
          ) : null
        ) : (
          <ul className="grid gap-1">
            {auswahl.map((c) => {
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
                      <span className="block truncate text-sm font-semibold">{zeilenTitel(c)}</span>
                      <span className="block truncate text-xs text-muted-foreground">{vorschauText(c.letzteNachricht, c.vonMir)}</span>
                    </span>
                    <span className="grid justify-items-end gap-1 text-xs text-muted-foreground">
                      {c.letzteNachrichtAm && <time dateTime={c.letzteNachrichtAm}>{relativeZeit(new Date(c.letzteNachrichtAm), jetzt)}</time>}
                      <span aria-hidden="true" className="size-2.5 rounded-full bg-primary" />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
        {alle.length > auswahl.length && (
          <p className="px-2.5 text-xs text-muted-foreground">und {alle.length - auswahl.length} weitere in „Alle Chats“</p>
        )}
      </section>
    </Kachel>
  )
}

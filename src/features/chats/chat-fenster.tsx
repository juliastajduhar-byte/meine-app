"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, MoreHorizontal, UsersRound } from "lucide-react"
import { ProfilFotoGross } from "@/components/profil-foto-gross"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { aeltereLaden, alsGelesenMarkieren, gruppeVerlassen, nachrichtSenden, stummschalten } from "./chats.actions"
import type { ChatDetail, Nachricht } from "./chats.data"
import { anzeigeName, datumTrenner, sortiereNachrichten, uhrzeit } from "./chats.rules"
import { MeldenDialog } from "./melden-dialog"
import { NachrichtEingabe } from "./nachricht-eingabe"
import { useEchtzeit } from "./use-echtzeit"

type Vorlaeufig = { clientId: string; text: string; status: "sendet" | "fehler"; meldung?: string }

function initialenVon(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((t) => t.charAt(0))
    .join("")
    .toUpperCase()
}

/** Messages from the page plus those that arrived here, each once, in one order for everybody (EC-3). */
function zusammenfuehren(...listen: Nachricht[][]): Nachricht[] {
  const nachId = new Map<number, Nachricht>()
  for (const liste of listen) for (const n of liste) nachId.set(n.id, n)
  return sortiereNachrichten([...nachId.values()])
}

// AC-2 to AC-4, AC-7, AC-9, AC-11, AC-13, AC-14, AC-23, EC-1, EC-5, EC-6, EC-7: one conversation.
export function ChatFenster({
  chat,
  ichId,
  zurueck,
  verwaltung,
}: {
  chat: ChatDetail
  ichId: string
  zurueck: { href: string; label: string; immer?: boolean }
  verwaltung?: React.ReactNode
}) {
  const router = useRouter()
  const [hier, setHier] = React.useState<Nachricht[]>([])
  const [aeltere, setAeltere] = React.useState<Nachricht[]>([])
  const [weitere, setWeitere] = React.useState(chat.weitereAeltere)
  const [vorlaeufig, setVorlaeufig] = React.useState<Vorlaeufig[]>([])
  const [meldenOffen, setMeldenOffen] = React.useState(false)
  const [laedt, starten] = React.useTransition()
  const ende = React.useRef<HTMLDivElement>(null)

  const alle = React.useMemo(() => zusammenfuehren(aeltere, chat.nachrichten, hier), [aeltere, chat.nachrichten, hier])
  const namen = React.useMemo(() => new Map(chat.teilnehmer.map((p) => [p.id, p.name])), [chat.teilnehmer])
  const offen = vorlaeufig.filter((v) => !alle.some((n) => n.client_id === v.clientId && n.absender_id === ichId))

  // AC-1, AC-10: opening the chat marks it read, then list and sidebar count follow.
  React.useEffect(() => {
    void alsGelesenMarkieren(chat.id).then(() => router.refresh())
  }, [chat.id, router])

  React.useEffect(() => {
    ende.current?.scrollIntoView?.({ block: "end" })
  }, [alle.length, offen.length])

  useEchtzeit({
    chatId: chat.id,
    beiNachricht: (n) => {
      setHier((liste) => [...liste, n])
      if (n.absender_id !== ichId) void alsGelesenMarkieren(chat.id)
    },
    // EC-6: after a dropped connection the page fetches everything again.
    nachWiederverbinden: () => router.refresh(),
  })

  async function schicken(text: string, clientId: string) {
    setVorlaeufig((liste) => [...liste.filter((v) => v.clientId !== clientId), { clientId, text, status: "sendet" }])
    try {
      const antwort = await nachrichtSenden({ chatId: chat.id, text, clientId })
      if (antwort.status === "gesendet") {
        setHier((liste) => [...liste, antwort.nachricht])
        setVorlaeufig((liste) => liste.filter((v) => v.clientId !== clientId))
      } else {
        setVorlaeufig((liste) => liste.map((v) => (v.clientId === clientId ? { ...v, status: "fehler", meldung: antwort.meldung } : v)))
      }
    } catch {
      // EC-1: the network is gone – the text stays, with a way to try again.
      setVorlaeufig((liste) => liste.map((v) => (v.clientId === clientId ? { ...v, status: "fehler" } : v)))
    }
  }

  function aeltereHolen() {
    const erste = alle[0]
    if (!erste) return
    starten(async () => {
      const antwort = await aeltereLaden(chat.id, erste.id)
      setAeltere((liste) => [...antwort.nachrichten, ...liste])
      setWeitere(antwort.weitereAeltere)
    })
  }

  // Date separators: the day of each message, shown above the first message of that day.
  const mitTrennern = React.useMemo(() => {
    const jetzt = new Date()
    return alle.map((n, i) => {
      const tag = datumTrenner(new Date(n.erstellt_am), jetzt)
      const vorher = i > 0 ? datumTrenner(new Date(alle[i - 1]!.erstellt_am), jetzt) : null
      return { n, trenner: tag !== vorher ? tag : null }
    })
  }, [alle])

  return (
    <section aria-labelledby="chat-titel" className="flex min-h-[70vh] flex-col overflow-hidden rounded-lg border border-border bg-background">
      <header className="flex items-center gap-3 border-b border-border p-3">
        <Link
          href={zurueck.href}
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            !zurueck.immer && "md:hidden"
          )}
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
          <span className="sr-only">{zurueck.label}</span>
        </Link>
        {chat.art === "gruppe" ? (
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-accent">
            <UsersRound className="size-4 text-primary" />
          </span>
        ) : (
          <ProfilFotoGross fotoAdresse={chat.partner?.fotoAdresse ?? null} initialen={initialenVon(chat.name)} name={chat.name} groesse="klein" />
        )}
        <div className="min-w-0 flex-1">
          <h1 id="chat-titel" className="truncate font-semibold">
            {chat.name}
          </h1>
          {chat.art === "gruppe" && <p className="text-xs text-muted-foreground">{chat.teilnehmer.length} Mitglieder</p>}
        </div>
        {verwaltung}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="icon" className="size-10 rounded-full">
              <MoreHorizontal aria-hidden="true" className="size-5" />
              <span className="sr-only">Chat-Optionen</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => void stummschalten(chat.id, !chat.stumm).then(() => router.refresh())}>
              {chat.stumm ? "Ton wieder an" : "Stummschalten"}
            </DropdownMenuItem>
            {chat.art === "einzel" && chat.partner && <DropdownMenuItem onSelect={() => setMeldenOffen(true)}>{chat.partner.name} melden</DropdownMenuItem>}
            {chat.art === "gruppe" && <DropdownMenuItem onSelect={() => void gruppeVerlassen(chat.id)}>Gruppe verlassen</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className="flex-1 overflow-y-auto p-4" aria-live="polite" aria-relevant="additions">
        {weitere && (
          <div className="mb-4 text-center">
            <Button type="button" variant="outline" size="sm" disabled={laedt} onClick={aeltereHolen}>
              {laedt ? "Wird geladen …" : "Ältere Nachrichten laden"}
            </Button>
          </div>
        )}
        {alle.length === 0 && offen.length === 0 ? (
          <p className="grid h-full place-items-center py-16 text-center text-muted-foreground">Schreib die erste Nachricht.</p>
        ) : (
          <ol aria-label="Nachrichten" className="grid gap-2">
            {mitTrennern.map(({ n, trenner }) => {
              const meins = n.absender_id === ichId
              return (
                <li key={n.id} className="grid gap-2">
                  {trenner && <p className="py-2 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">{trenner}</p>}
                  <div className={cn("flex", meins ? "justify-end" : "justify-start")}>
                    <div className={cn("max-w-[80%] rounded-2xl px-4 py-2.5", meins ? "rounded-br-sm bg-accent" : "rounded-bl-sm bg-muted")}>
                      {chat.art === "gruppe" && !meins && (
                        <p className="mb-0.5 text-xs font-semibold">{anzeigeName(n.absender_id ? namen.get(n.absender_id) : null)}</p>
                      )}
                      {/* EC-7: plain text – React escapes it, nothing is rendered as HTML. */}
                      <p className="whitespace-pre-wrap break-words text-[15px]">{n.text}</p>
                      <p className="mt-1 text-right text-[11px] text-muted-foreground">
                        <span className="sr-only">{meins ? "Du, " : ""}</span>
                        <time dateTime={n.erstellt_am}>{uhrzeit(new Date(n.erstellt_am))}</time>
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
            {offen.map((v) => (
              <li key={v.clientId} className="flex justify-end">
                <div className={cn("max-w-[80%] rounded-2xl rounded-br-sm px-4 py-2.5", v.status === "fehler" ? "bg-background ring-[1.5px] ring-primary" : "bg-accent opacity-70")}>
                  <p className="whitespace-pre-wrap break-words text-[15px]">{v.text}</p>
                  {v.status === "sendet" ? (
                    <p className="mt-1 text-right text-[11px] text-muted-foreground">Wird gesendet …</p>
                  ) : (
                    <p role="alert" className="mt-1 text-right text-xs font-medium text-primary-hover">
                      {v.meldung ?? "Nicht gesendet"} –{" "}
                      <button type="button" className="underline underline-offset-2" onClick={() => void schicken(v.text, v.clientId)}>
                        erneut versuchen
                      </button>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
        <div ref={ende} />
      </div>

      <NachrichtEingabe onSenden={(text) => void schicken(text, crypto.randomUUID())} />

      {chat.art === "einzel" && chat.partner && (
        <MeldenDialog offen={meldenOffen} onOffen={setMeldenOffen} chatId={chat.id} gemeldet={chat.partner} />
      )}
    </section>
  )
}

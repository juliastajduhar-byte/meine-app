import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BildPlatzhalter } from "./bild-platzhalter"
import { hero } from "./startseite.content"

export function Hero() {
  const { chat, job } = hero
  return (
    <section aria-labelledby="hero-titel" className="mx-auto max-w-[1240px] px-4 pt-6 md:pt-10">
      <p className="meta flex justify-between gap-4 border-b border-foreground pb-3">
        {hero.meta.map((m, i) => (
          <span key={m} className={i === 1 ? "hidden md:inline" : undefined}>
            {m}
          </span>
        ))}
      </p>

      <h1 id="hero-titel" className="pb-4 pt-8 md:pt-10">
        <span className="sr-only">{hero.titel}</span>
        <span aria-hidden="true" className="display flex flex-wrap items-baseline gap-x-[0.12em] text-[clamp(64px,17vw,236px)]">
          {hero.anzeige}
          <span className="text-[0.5em]">→</span>
        </span>
      </h1>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-end">
        <div>
          <p className="max-w-[40ch] text-[17px] leading-relaxed">{hero.text}</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button asChild>
              <Link href="/registrieren">
                Profil anlegen
                <PfeilPunkt />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="#was-dich-erwartet">
                Umschauen
                <PfeilPunkt art="punkt" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative md:mb-0">
          <BildPlatzhalter alt={hero.bildAlt} verhaeltnis="16 / 9" className="max-h-[340px] min-h-[200px]" />
          {/* Decorative demo cards: screen readers skip them, the Demo tag stays visible (AC-18).
              On phones the chat card sits below the photo instead of covering it. */}
          <div aria-hidden="true" data-demo={job.demo} className="absolute left-3 top-3 flex max-w-[calc(100%-1.5rem)] -rotate-2 items-center gap-2 rounded-lg bg-background px-3 py-2 text-[11px] shadow-[0_18px_40px_rgba(20,21,22,0.14)] sm:px-3.5 sm:py-2.5 sm:text-xs">
            <Badge variant="neu">Neu</Badge>
            <span>{job.text}</span>
            <Badge variant="mpg" className="h-5 px-2 text-[10px]">Demo</Badge>
          </div>
          <div aria-hidden="true" data-demo={chat.demo} className="relative z-10 -mt-8 ml-auto mr-3 w-[min(300px,88%)] rotate-2 rounded-lg md:absolute md:-bottom-8 md:right-3 md:mr-0 md:mt-0 bg-background p-3.5 shadow-[0_18px_40px_rgba(20,21,22,0.14)]">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-grau text-[13px] font-bold text-white">{chat.initialen}</span>
              <div className="min-w-0">
                <b className="block text-sm">{chat.name}</b>
                <small className="text-xs text-muted-foreground">{chat.info}</small>
              </div>
              <Badge variant="demo" className="ml-auto">Demo</Badge>
            </div>
            <p className="mt-2.5 rounded-[14px_14px_14px_4px] bg-muted px-3.5 py-2.5 text-[13px]">{chat.nachricht}</p>
            <p className="ml-7 mt-2.5 rounded-[14px_14px_4px_14px] bg-accent px-3.5 py-2.5 text-[13px] text-accent-foreground">{chat.antwort}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

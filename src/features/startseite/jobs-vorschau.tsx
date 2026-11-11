import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { BildPlatzhalter } from "./bild-platzhalter"
import { kachelVariants } from "./kachel"
import { jobs } from "./startseite.content"

// Example jobs only: every link leads to sign-up, the real job board comes with PROJ-8 (AC-15).
export function JobsVorschau() {
  return (
    <section aria-labelledby="jobs-titel" data-demo={jobs.demo} className="mx-auto max-w-[1240px] px-4 pb-20 md:pb-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center">
        <ul className="grid gap-2 lg:order-first">
          {jobs.eintraege.map((j) => (
            <li key={j.titel}>
              <Link
                href="/registrieren"
                className={cn(
                  kachelVariants({ ton: j.ton }),
                  "grid grid-cols-[minmax(0,1fr)_28px] items-center gap-x-3.5 gap-y-1 rounded-[10px] px-4 py-3.5 text-[13px] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:grid-cols-[150px_minmax(0,1fr)_28px]"
                )}
              >
                <span className="text-[11px] font-semibold uppercase leading-tight">{j.titel}</span>
                <span className="col-start-1 sm:col-start-auto">{j.details}</span>
                <PfeilPunkt
                  art="punkt"
                  className={cn(
                    "col-start-2 row-span-2 row-start-1 size-6 sm:col-start-3 sm:row-span-1",
                    j.ton === "schwarz" && "bg-primary text-primary-foreground"
                  )}
                />
              </Link>
            </li>
          ))}
        </ul>
        <div className="order-first lg:order-none">
          <BildPlatzhalter alt={jobs.bildAlt} verhaeltnis="16 / 9" rund className="mb-6 max-h-[220px]" />
          <h2 id="jobs-titel" className="max-w-[18ch] text-[clamp(32px,4.6vw,56px)] font-light uppercase leading-[1.05] tracking-tight">
            {jobs.titel}
          </h2>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button asChild variant="contrast">
              <Link href="/registrieren">
                Alle Jobs
                <PfeilPunkt />
              </Link>
            </Button>
            <Badge variant="demo">Demo</Badge>
          </div>
        </div>
      </div>
    </section>
  )
}

import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { Kachel } from "./kachel"
import { dabeiSein } from "./startseite.content"
import { Stern } from "./stern"

// Closing call to action. No e-mail form here: sign-up and its data stay entirely in PROJ-2.
export function DabeiSein() {
  return (
    <section aria-labelledby="dabei-titel" className="mx-auto max-w-[1240px] px-4 pb-20 md:pb-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Kachel ton="rot" className="p-6 md:p-11">
          <h2 id="dabei-titel" className="display text-[clamp(64px,10vw,140px)]">{dabeiSein.titel}</h2>
          <Button asChild variant="contrast" className="mt-8">
            <Link href="/registrieren">
              Registrieren
              <PfeilPunkt />
            </Link>
          </Button>
        </Kachel>
        <Kachel ton="schwarz" className="flex min-h-[220px] flex-col justify-between gap-6 p-6">
          <Stern className="size-16 text-primary" />
          <Button asChild className="self-start">
            <Link href="#faq">
              Zum FAQ
              <PfeilPunkt />
            </Link>
          </Button>
        </Kachel>
      </div>
    </section>
  )
}

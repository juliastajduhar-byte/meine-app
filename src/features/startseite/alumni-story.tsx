import { Badge } from "@/components/ui/badge"
import { BildPlatzhalter } from "./bild-platzhalter"
import { Kachel } from "./kachel"
import { alumniStory } from "./startseite.content"

export function AlumniStory() {
  const s = alumniStory
  return (
    <section aria-labelledby="story-titel" data-demo={s.demo} className="mx-auto max-w-[1240px] px-4 pb-20 md:pb-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <h2 id="story-titel" className="display max-w-[7ch] text-[clamp(64px,11vw,150px)]">{s.titel}</h2>
        <div>
          <div aria-hidden="true" className="grid grid-cols-3 items-end gap-2.5">
            <BildPlatzhalter alt="" dekorativ verhaeltnis="3 / 4" />
            <BildPlatzhalter alt="" dekorativ verhaeltnis="3 / 4.2" className="scale-y-110 origin-bottom" />
            <BildPlatzhalter alt="" dekorativ verhaeltnis="3 / 3.4" />
          </div>
          <Kachel ton="grau" className="mt-2.5">
            <figure className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <blockquote className="text-[clamp(20px,2.4vw,28px)] font-light uppercase leading-tight tracking-tight">
                „{s.zitat}“
              </blockquote>
              <figcaption className="flex flex-wrap items-center gap-2 text-sm">
                <span>
                  {s.name}, {s.beruf}
                </span>
                <Badge variant="mmk">
                  {s.studiengang} {s.jahrgang}
                </Badge>
                <Badge variant="demo">Demo</Badge>
              </figcaption>
            </figure>
          </Kachel>
        </div>
      </div>
    </section>
  )
}

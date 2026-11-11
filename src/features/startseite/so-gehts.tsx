import { BildPlatzhalter } from "./bild-platzhalter"
import { soGehts } from "./startseite.content"

export function SoGehts() {
  return (
    <section aria-labelledby="so-gehts-titel" className="mx-auto max-w-[1240px] px-4 pb-20 md:pb-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end">
        <div className="lg:order-last">
          <h2 id="so-gehts-titel" className="display text-[clamp(64px,9vw,128px)]">{soGehts.titel}</h2>
          <p aria-hidden="true" className="font-display text-4xl font-light">↓</p>
        </div>
        <BildPlatzhalter alt={soGehts.bildAlt} verhaeltnis="1 / 1" rund className="max-w-[180px]" />
        <ol className="grid gap-6">
          {soGehts.schritte.map((s, i) => (
            <li key={s.titel} className="flex items-start gap-3">
              <span aria-hidden="true" className="font-display text-5xl font-light leading-[0.9]">{i + 1}.</span>
              <div>
                <h3 className="font-display text-lg font-normal lowercase leading-tight">{s.titel}</h3>
                <p className="mt-1.5 max-w-[46ch] text-[13px] text-muted-foreground">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

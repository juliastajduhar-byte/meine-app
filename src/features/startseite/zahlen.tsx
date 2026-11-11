import { Kachel } from "./kachel"
import { studiengang } from "./startseite.content"
import { Stern } from "./stern"

// Key facts about the degree programme – public information, not insights into the network (AC-13, AC-20).
export function Zahlen() {
  return (
    <section aria-labelledby="studiengang-titel" className="mx-auto max-w-[1240px] px-4 pt-12">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 id="studiengang-titel" className="meta">{studiengang.titel}</h2>
        <a
          href={studiengang.quelle.url}
          target="_blank"
          rel="noopener noreferrer"
          className="meta rounded-sm text-muted-foreground underline underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {studiengang.quelle.text}
          <span className="sr-only"> (öffnet in neuem Tab)</span>
        </a>
      </div>
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-[1.3fr_1fr_1fr_0.55fr]">
        {studiengang.eintraege.map((e) => (
          <li key={e.wert}>
            <Kachel ton={e.ton} className="flex h-full min-h-[130px] flex-col justify-end">
              <b className="block text-[clamp(30px,3.6vw,48px)] font-light leading-none tracking-tight">{e.wert}</b>
              <span className="mt-1.5 block max-w-[26ch] text-xs opacity-85">{e.text}</span>
            </Kachel>
          </li>
        ))}
        <li aria-hidden="true">
          <Kachel ton="schwarz" className="grid h-full min-h-[130px] place-items-center text-primary">
            <Stern className="size-14" />
          </Kachel>
        </li>
      </ul>
    </section>
  )
}

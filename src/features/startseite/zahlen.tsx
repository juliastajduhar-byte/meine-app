import { Badge } from "@/components/ui/badge"
import { Kachel } from "./kachel"
import { zahlen } from "./startseite.content"
import { Stern } from "./stern"

export function Zahlen() {
  return (
    <section aria-labelledby="zahlen-titel" data-demo={zahlen.demo} className="mx-auto max-w-[1240px] px-4 pt-12">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="zahlen-titel" className="meta">{zahlen.titel}</h2>
        <Badge variant="demo">Demo</Badge>
      </div>
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-[1.3fr_1fr_1fr_0.55fr]">
        {zahlen.eintraege.map((z) => (
          <li key={z.text}>
            <Kachel ton={z.ton} className="flex h-full min-h-[130px] flex-col justify-end">
              <b className="block text-[clamp(34px,4vw,52px)] font-light leading-none tracking-tight">{z.wert}</b>
              <span className="mt-1.5 block max-w-[18ch] text-xs opacity-85">{z.text}</span>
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

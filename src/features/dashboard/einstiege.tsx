import Link from "next/link"
import { kachelVariants } from "@/components/kachel"
import { cn } from "@/lib/utils"
import { EINSTIEGE } from "./dashboard.rules"

// AC-2, AC-3: the four areas as labelled tiles, each one click away.
export function Einstiege() {
  return (
    <section aria-labelledby="einstiege-titel">
      <h2 id="einstiege-titel" className="sr-only">
        Bereiche
      </h2>
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {EINSTIEGE.map((e) => (
          <li key={e.href}>
            <Link
              href={e.href}
              className={cn(
                kachelVariants({ ton: e.ton }),
                "flex h-full min-h-[160px] flex-col justify-between transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              )}
            >
              <span className="meta" aria-hidden="true">
                {e.nr}
              </span>
              <span className="block text-sm font-semibold uppercase">{e.titel}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

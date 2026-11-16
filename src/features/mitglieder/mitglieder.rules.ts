// Pure rules of the member directory: filtering, counting per city, map positions and circle sizes.
// No framework, no IO (see .dependency-cruiser.cjs → pure-rules).
import { erkenneStadt } from "@/lib/staedte.rules"
import { GRENZEN, KARTE } from "./deutschland-umriss.rules"
import type { VerzeichnisFilter } from "./mitglieder.schema"

export type Mitglied = {
  id: string
  vorname: string
  nachname: string
  studiengang: "MMK" | "MPG"
  abschlussjahr: number
  /** Only when the member released it – the view leaves it empty otherwise (AC-8). */
  stadt: string | null
  beruf: string | null
  kurzvorstellung: string | null
  interessen: string[]
  linkedin: string | null
  fotoAdresse: string | null
}

export const SEITE = 20

/** Same formula as scripts/deutschland-umriss.mjs, so cities sit where the outline is. */
export function projiziere(lat: number, lon: number): { x: number; y: number } {
  const breite = Math.cos((51 * Math.PI) / 180)
  return {
    x: KARTE.rand + (lon - GRENZEN.westen) * breite * KARTE.skala,
    y: KARTE.rand + (GRENZEN.norden - lat) * KARTE.skala,
  }
}

function name(m: Mitglied) {
  return `${m.vorname} ${m.nachname}`.toLocaleLowerCase("de-DE")
}

/** AC-2, AC-3, AC-13: search, study programme, year and city combined. `ohneStadt` for the map count. */
export function mitgliederFiltern(alle: Mitglied[], filter: VerzeichnisFilter, ohneStadt = false): Mitglied[] {
  const begriff = filter.q.toLocaleLowerCase("de-DE")
  const stadt = ohneStadt || !filter.stadt ? null : (erkenneStadt(filter.stadt)?.name ?? filter.stadt)
  return alle.filter(
    (m) =>
      (!begriff || name(m).includes(begriff)) &&
      (filter.studiengang === "alle" || m.studiengang === filter.studiengang) &&
      (!filter.jahrgang || String(m.abschlussjahr) === filter.jahrgang) &&
      (!stadt || (erkenneStadt(m.stadt)?.name ?? m.stadt) === stadt)
  )
}

export type StadtPunkt = { stadt: string; anzahl: number; x: number; y: number }

/** AC-5, AC-12: one point per known city; unknown or hidden cities do not count on the map. */
export function nachStadtZaehlen(mitglieder: Mitglied[]): { punkte: StadtPunkt[]; ohneKarte: number } {
  const zaehler = new Map<string, StadtPunkt>()
  let ohneKarte = 0
  for (const m of mitglieder) {
    const stadt = erkenneStadt(m.stadt)
    if (!stadt) {
      ohneKarte++
      continue
    }
    const punkt = zaehler.get(stadt.name) ?? { stadt: stadt.name, anzahl: 0, ...projiziere(stadt.lat, stadt.lon) }
    punkt.anzahl++
    zaehler.set(stadt.name, punkt)
  }
  // Big circles first, so small ones are drawn on top and stay clickable (EC-2).
  return { punkte: [...zaehler.values()].sort((a, b) => b.anzahl - a.anzahl || a.stadt.localeCompare(b.stadt)), ohneKarte }
}

/** EC-2: the area grows with the count, the diameter between 18 and 44 px. */
export function kreisGroesse(anzahl: number, groesste: number): number {
  if (groesste <= 1) return 18
  return Math.round(18 + 26 * Math.sqrt((anzahl - 1) / (groesste - 1)))
}

/** The choices of the filter dropdowns, from the members that exist. */
export function filterOptionen(alle: Mitglied[]): { staedte: string[]; jahrgaenge: number[] } {
  const staedte = new Set<string>()
  const jahrgaenge = new Set<number>()
  for (const m of alle) {
    const stadt = erkenneStadt(m.stadt)?.name ?? m.stadt?.trim()
    if (stadt) staedte.add(stadt)
    jahrgaenge.add(m.abschlussjahr)
  }
  return {
    staedte: [...staedte].sort((a, b) => a.localeCompare(b, "de")),
    jahrgaenge: [...jahrgaenge].sort((a, b) => b - a),
  }
}

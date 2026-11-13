// Pure dashboard rules: greeting, numbers, relative times and initials. No framework, no IO
// (see .dependency-cruiser.cjs → pure-rules).

/** AC-1, EC-2: the first name when there is one. */
export function begruessung(vorname: string | null | undefined): string {
  const name = vorname?.trim()
  return name ? `Willkommen zurück, ${name}!` : "Willkommen zurück!"
}

/** EC-3: large numbers stay short so the tiles keep their layout. */
export function kennzahlText(anzahl: number): string {
  return anzahl > 999 ? "999+" : String(anzahl)
}

const MINUTE = 60_000
const STUNDE = 60 * MINUTE
const TAG = 24 * STUNDE

/** AC-11: "vor 2 Stunden" etc. "jetzt" is an input, so the rule needs no clock. */
export function relativeZeit(zeitpunkt: Date, jetzt: Date): string {
  const abstand = jetzt.getTime() - zeitpunkt.getTime()
  if (abstand < MINUTE) return "gerade eben"
  if (abstand < STUNDE) {
    const minuten = Math.floor(abstand / MINUTE)
    return minuten === 1 ? "vor 1 Minute" : `vor ${minuten} Minuten`
  }
  if (abstand < TAG) {
    const stunden = Math.floor(abstand / STUNDE)
    return stunden === 1 ? "vor 1 Stunde" : `vor ${stunden} Stunden`
  }
  const tage = Math.floor(abstand / TAG)
  if (tage === 1) return "gestern"
  if (tage < 7) return `vor ${tage} Tagen`
  return zeitpunkt.toLocaleDateString("de-DE", { day: "numeric", month: "short", timeZone: "Europe/Berlin" })
}

/** Avatar fallback until profile photos exist: "Lisa Müller" → "LM", "MMK Jahrgang 2023" → "MJ". */
export function initialen(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((teil) => teil[0]!.toUpperCase())
    .join("")
}

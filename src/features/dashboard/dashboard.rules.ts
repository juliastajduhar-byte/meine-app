// Pure dashboard rules: greeting, counters and the entry cards. No framework, no IO
// (see .dependency-cruiser.cjs → pure-rules).

/** AC-1, EC-2: the first name when there is one, otherwise a plain "Hallo!". */
export function begruessung(vorname: string | null | undefined): string {
  const name = vorname?.trim()
  return name ? `Hallo, ${name}!` : "Hallo!"
}

/** EC-3: large counts stay short. */
export function anzahlText(anzahl: number): string {
  return anzahl > 99 ? "99+" : String(anzahl)
}

// AC-2: every area as a labelled card; each card is one click away (AC-3).
export const EINSTIEGE = [
  { nr: "01", titel: "Mitglieder", href: "/netzwerk", ton: "grau" },
  { nr: "02", titel: "Chats", href: "/chats", ton: "rot" },
  { nr: "03", titel: "Wissen & Insights", href: "/wissen", ton: "schwarz" },
  { nr: "04", titel: "Mein Profil", href: "/profil", ton: "grau" },
] as const

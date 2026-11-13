// Invented example data for the overview (PROJ-5 AC-12), shown with a "Demo" label until chats,
// groups and members are connected (PROJ-4/6/7/9). No real people.

export type Kennzahlen = { aktiveChats: number; gruppenchats: number; mitglieder: number }

// AC-14: only things every member may see anyway – never private messages or hidden profile fields.
export type NeuigkeitArt = "neues-mitglied" | "neue-gruppe" | "neuer-beitrag" | "gruppe-aktiv"

export type Neuigkeit = {
  id: string
  art: NeuigkeitArt
  wer: string
  istGruppe: boolean
  was: string
  zeitpunkt: Date
}

export const DEMO_KENNZAHLEN: Kennzahlen = { aktiveChats: 12, gruppenchats: 5, mitglieder: 248 }

const MINUTE = 60_000
const STUNDE = 60 * MINUTE
const TAG = 24 * STUNDE

export function demoNeuigkeiten(jetzt: Date): Neuigkeit[] {
  const vor = (ms: number) => new Date(jetzt.getTime() - ms)
  return [
    { id: "d1", art: "neuer-beitrag", wer: "Lisa Müller", istGruppe: false, was: "hat eine Alumni-Story geteilt: „Mein Weg in die Social-Media-Agentur“.", zeitpunkt: vor(2 * STUNDE) },
    { id: "d2", art: "neue-gruppe", wer: "MMK Jahrgang 2023", istGruppe: true, was: "hat eine neue Gruppe erstellt: „Freelance Talk“.", zeitpunkt: vor(5 * STUNDE) },
    { id: "d3", art: "neues-mitglied", wer: "Jonas Weber", istGruppe: false, was: "ist neu im Netzwerk (MPG, Jahrgang 2022).", zeitpunkt: vor(TAG + 3 * STUNDE) },
    { id: "d4", art: "gruppe-aktiv", wer: "Kreativ Austausch", istGruppe: true, was: "hat 4 neue Mitglieder.", zeitpunkt: vor(2 * TAG) },
    { id: "d5", art: "neues-mitglied", wer: "Sophie Reinhardt", istGruppe: false, was: "ist neu im Netzwerk (MMK, Jahrgang 2024).", zeitpunkt: vor(4 * TAG) },
  ]
}

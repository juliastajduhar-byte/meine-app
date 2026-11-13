import { begruessung, initialen, kennzahlText, relativeZeit } from "./dashboard.rules"

describe("begruessung", () => {
  it("begrüßt mit dem Vornamen (AC-1)", () => {
    expect(begruessung("Lea")).toBe("Willkommen zurück, Lea!")
    expect(begruessung("  Lea ")).toBe("Willkommen zurück, Lea!")
  })

  it("lässt den Namen weg, wenn keiner da ist (EC-2)", () => {
    expect(begruessung(null)).toBe("Willkommen zurück!")
    expect(begruessung("   ")).toBe("Willkommen zurück!")
  })
})

describe("kennzahlText", () => {
  it("kürzt sehr große Zahlen auf „999+“ (EC-3)", () => {
    expect(kennzahlText(0)).toBe("0")
    expect(kennzahlText(999)).toBe("999")
    expect(kennzahlText(1000)).toBe("999+")
  })
})

describe("relativeZeit", () => {
  const jetzt = new Date("2026-11-13T12:00:00Z")
  const vor = (ms: number) => new Date(jetzt.getTime() - ms)
  const minute = 60_000
  const stunde = 60 * minute
  const tag = 24 * stunde

  it("beschreibt den Zeitpunkt wie im Gespräch (AC-11)", () => {
    expect(relativeZeit(vor(20_000), jetzt)).toBe("gerade eben")
    expect(relativeZeit(vor(minute), jetzt)).toBe("vor 1 Minute")
    expect(relativeZeit(vor(5 * minute), jetzt)).toBe("vor 5 Minuten")
    expect(relativeZeit(vor(stunde), jetzt)).toBe("vor 1 Stunde")
    expect(relativeZeit(vor(2 * stunde), jetzt)).toBe("vor 2 Stunden")
    expect(relativeZeit(vor(tag + stunde), jetzt)).toBe("gestern")
    expect(relativeZeit(vor(3 * tag), jetzt)).toBe("vor 3 Tagen")
  })

  it("nennt ab einer Woche das Datum", () => {
    expect(relativeZeit(new Date("2026-11-04T09:00:00Z"), jetzt)).toBe("4. Nov.")
  })
})

describe("initialen", () => {
  it("nimmt die Anfangsbuchstaben der ersten beiden Wörter", () => {
    expect(initialen("Lisa Müller")).toBe("LM")
    expect(initialen("MMK Jahrgang 2023")).toBe("MJ")
    expect(initialen("lea")).toBe("L")
  })
})

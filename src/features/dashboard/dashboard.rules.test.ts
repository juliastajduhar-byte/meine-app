import { anzahlText, begruessung, EINSTIEGE } from "./dashboard.rules"

describe("begruessung", () => {
  it("begrüßt mit dem Vornamen (AC-1)", () => {
    expect(begruessung("Lea")).toBe("Hallo, Lea!")
    expect(begruessung("  Lea ")).toBe("Hallo, Lea!")
  })

  it("sagt nur „Hallo!“, wenn kein Vorname da ist (EC-2)", () => {
    expect(begruessung(null)).toBe("Hallo!")
    expect(begruessung(undefined)).toBe("Hallo!")
    expect(begruessung("   ")).toBe("Hallo!")
  })
})

describe("anzahlText", () => {
  it("kürzt große Zahlen auf „99+“ (EC-3)", () => {
    expect(anzahlText(0)).toBe("0")
    expect(anzahlText(99)).toBe("99")
    expect(anzahlText(100)).toBe("99+")
    expect(anzahlText(4711)).toBe("99+")
  })
})

describe("EINSTIEGE", () => {
  it("führt zu Mitgliedern, Chats, Wissen & Insights und Mein Profil – ohne Jobbörse (AC-2)", () => {
    expect(EINSTIEGE.map((e) => [e.titel, e.href])).toEqual([
      ["Mitglieder", "/netzwerk"],
      ["Chats", "/chats"],
      ["Wissen & Insights", "/wissen"],
      ["Mein Profil", "/profil"],
    ])
  })
})

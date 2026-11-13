import { demoNeuigkeiten } from "./dashboard.demo"

describe("demoNeuigkeiten", () => {
  const jetzt = new Date("2026-11-13T12:00:00Z")

  it("liefert höchstens 5 Einträge, neueste zuerst (AC-11)", () => {
    const eintraege = demoNeuigkeiten(jetzt)
    expect(eintraege.length).toBeLessThanOrEqual(5)
    const zeiten = eintraege.map((e) => e.zeitpunkt.getTime())
    expect(zeiten).toEqual([...zeiten].sort((a, b) => b - a))
    expect(zeiten.every((z) => z <= jetzt.getTime())).toBe(true)
  })

  it("enthält nur Arten, die alle Mitglieder sehen dürfen (AC-14)", () => {
    const erlaubt = ["neues-mitglied", "neue-gruppe", "neuer-beitrag", "gruppe-aktiv"]
    expect(demoNeuigkeiten(jetzt).every((e) => erlaubt.includes(e.art))).toBe(true)
  })
})

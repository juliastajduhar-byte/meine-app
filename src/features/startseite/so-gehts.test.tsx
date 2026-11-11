import { render, screen, within } from "@testing-library/react"
import { SoGehts } from "./so-gehts"

describe("SoGehts", () => {
  it("zeigt drei nummerierte Schritte in der richtigen Reihenfolge", () => {
    render(<SoGehts />)
    expect(screen.getByRole("heading", { level: 2, name: "So geht's" })).toBeInTheDocument()
    const liste = screen.getByRole("list")
    expect(liste.tagName).toBe("OL")
    const titel = within(liste).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)
    expect(titel).toEqual([
      "Mit einem Link per Mail registrieren",
      "Profil anlegen – in zwei Minuten",
      "Leute finden und direkt schreiben",
    ])
  })
})

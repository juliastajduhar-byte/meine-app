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

  it("führt mit dem großen Pfeil nach rechts zur Registrierung", () => {
    const { container } = render(<SoGehts />)
    const link = screen.getByRole("link", { name: /Jetzt registrieren/ })
    expect(link).toHaveAttribute("href", "/registrieren")
    expect(link.querySelector("svg.lucide-arrow-right")).not.toBeNull()
    expect(container.textContent).not.toContain("↓")
  })
})

import { render, screen } from "@testing-library/react"
import { studiengang } from "./startseite.content"
import { Zahlen } from "./zahlen"

describe("Zahlen (Studiengang-Kacheln)", () => {
  it("zeigt die Eckdaten des Studiengangs Digitale Medien", () => {
    render(<Zahlen />)
    expect(screen.getByRole("heading", { level: 2, name: "Der Studiengang Digitale Medien" })).toBeInTheDocument()
    for (const e of studiengang.eintraege) {
      expect(screen.getByText(e.wert)).toBeInTheDocument()
      expect(screen.getByText(e.text)).toBeInTheDocument()
    }
    expect(screen.getByText(/210 ECTS/)).toBeInTheDocument()
  })

  it("nennt die Quelle mit Link zur DHBW-Seite in neuem Tab", () => {
    render(<Zahlen />)
    const quelle = screen.getByRole("link", { name: /Quelle: DHBW Mannheim/ })
    expect(quelle).toHaveAttribute("href", expect.stringContaining("mannheim.dhbw.de"))
    expect(quelle).toHaveAttribute("target", "_blank")
    expect(quelle).toHaveAttribute("rel", expect.stringContaining("noopener"))
  })

  it("zeigt keine Mitgliederzahlen", () => {
    const { container } = render(<Zahlen />)
    expect(container.textContent).not.toMatch(/Mitglieder|dabei|Jobs/)
  })
})

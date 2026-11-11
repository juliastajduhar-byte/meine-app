import { render, screen } from "@testing-library/react"
import { zahlen } from "./startseite.content"
import { Zahlen } from "./zahlen"

describe("Zahlen", () => {
  it("zeigt drei Zahlen mit Beschreibung", () => {
    render(<Zahlen />)
    for (const z of zahlen.eintraege) {
      expect(screen.getByText(z.wert)).toBeInTheDocument()
      expect(screen.getByText(z.text)).toBeInTheDocument()
    }
  })

  it("kennzeichnet die erfundenen Zahlen sichtbar als Demo", () => {
    render(<Zahlen />)
    const abschnitt = screen.getByRole("region", { name: zahlen.titel })
    expect(abschnitt).toHaveTextContent("Demo")
  })
})

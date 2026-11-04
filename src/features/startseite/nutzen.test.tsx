import { render, screen } from "@testing-library/react"
import { Nutzen } from "./nutzen"

describe("Nutzen", () => {
  it("zeigt h2 und vier Karten mit h3-Titeln", () => {
    render(<Nutzen />)
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument()
    const titel = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)
    expect(titel).toEqual(["Menschen finden", "Jobs entdecken", "Wissen austauschen", "Community erleben"])
  })

  it("blendet dekorative Icons für Screenreader aus", () => {
    const { container } = render(<Nutzen />)
    const svgs = container.querySelectorAll("svg")
    expect(svgs.length).toBe(4)
    svgs.forEach((s) => expect(s).toHaveAttribute("aria-hidden", "true"))
  })
})

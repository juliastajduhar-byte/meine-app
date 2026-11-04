import { render, screen } from "@testing-library/react"
import { Hero } from "./hero"

describe("Hero", () => {
  it("hat genau eine h1 mit der Leitidee", () => {
    render(<Hero />)
    const h1 = screen.getAllByRole("heading", { level: 1 })
    expect(h1).toHaveLength(1)
    expect(h1[0]).toHaveTextContent("Gemeinsam im Studium gewachsen")
  })

  it("bietet Registrieren und Anmelden", () => {
    render(<Hero />)
    expect(screen.getByRole("link", { name: "Jetzt registrieren" })).toHaveAttribute("href", "/registrieren")
    expect(screen.getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/anmelden")
  })
})

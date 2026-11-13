import { render, screen } from "@testing-library/react"
import { DabeiSein } from "./dabei-sein"

describe("DabeiSein", () => {
  it("führt zur Registrierung und zum FAQ", () => {
    render(<DabeiSein />)
    expect(screen.getByRole("heading", { level: 2, name: "Dabei sein" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Registrieren" })).toHaveAttribute("href", "/registrieren")
    expect(screen.getByRole("link", { name: "Zum FAQ" })).toHaveAttribute("href", "#faq")
  })

  it("zeigt nur Überschrift und Buttons, ohne Zusatztexte", () => {
    const { container } = render(<DabeiSein />)
    expect(container.textContent).toBe("Dabei seinRegistrierenZum FAQ")
  })

  it("enthält kein Formular, die Registrierung bleibt auf ihrer eigenen Seite", () => {
    const { container } = render(<DabeiSein />)
    expect(container.querySelector("form, input")).toBeNull()
  })
})

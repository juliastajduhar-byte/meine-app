import { render, screen } from "@testing-library/react"
import { SiteHeader } from "./site-header"

describe("SiteHeader", () => {
  it("zeigt einen Logo-Platzhalter, der zur Startseite führt", () => {
    render(<SiteHeader />)
    const logo = screen.getByRole("link", { name: "digital.connect – zur Startseite" })
    expect(logo).toHaveAttribute("href", "/")
    expect(logo).toHaveTextContent("Logo")
  })

  it("zeigt Anmelden und Registrieren mit den richtigen Zielen", () => {
    render(<SiteHeader />)
    expect(screen.getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/anmelden")
    expect(screen.getByRole("link", { name: "Registrieren" })).toHaveAttribute("href", "/registrieren")
  })

  it("ist ein header-Landmark", () => {
    render(<SiteHeader />)
    expect(screen.getByRole("banner")).toBeInTheDocument()
  })
})

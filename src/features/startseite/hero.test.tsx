import { render, screen } from "@testing-library/react"
import { Hero } from "./hero"
import { hero } from "./startseite.content"

describe("Hero", () => {
  it("hat genau eine h1 mit digital.connect, die Screenreader als ganzen Satz lesen", () => {
    render(<Hero />)
    const h1 = screen.getAllByRole("heading", { level: 1 })
    expect(h1).toHaveLength(1)
    expect(h1[0]).toHaveAccessibleName(hero.titel)
    expect(h1[0]).toHaveTextContent("digital.connect")
  })

  it("nennt den Studiengang Digitale Medien in der Meta-Zeile", () => {
    render(<Hero />)
    expect(screen.getByText("Digitale Medien")).toBeInTheDocument()
    expect(screen.queryByText("Medien & Kommunikation")).toBeNull()
  })

  it("hat nur den Button Profil anlegen, der zur Registrierung führt", () => {
    render(<Hero />)
    const links = screen.getAllByRole("link")
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAccessibleName("Profil anlegen")
    expect(links[0]).toHaveAttribute("href", "/registrieren")
  })

  it("zeigt ein Foto mit Alt-Text und keine Karten mit Einblicken", () => {
    const { container } = render(<Hero />)
    expect(screen.getByRole("img", { name: hero.bildAlt })).toBeInTheDocument()
    expect(container.querySelector("[aria-hidden='true'] p, [data-demo]")).toBeNull()
    expect(container.textContent).not.toMatch(/Demo|Tom|Praktikum/)
  })
})

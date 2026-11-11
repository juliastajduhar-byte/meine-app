import { render, screen } from "@testing-library/react"
import { Hero } from "./hero"
import { hero } from "./startseite.content"

describe("Hero", () => {
  it("hat genau eine h1, die Screenreader als ganzen Satz lesen", () => {
    render(<Hero />)
    const h1 = screen.getAllByRole("heading", { level: 1 })
    expect(h1).toHaveLength(1)
    expect(h1[0]).toHaveAccessibleName("Gemeinsam im Studium gewachsen – Kontakte, die bleiben")
  })

  it("führt mit Profil anlegen zur Registrierung und mit Umschauen zum nächsten Abschnitt", () => {
    render(<Hero />)
    expect(screen.getByRole("link", { name: "Profil anlegen" })).toHaveAttribute("href", "/registrieren")
    expect(screen.getByRole("link", { name: "Umschauen" })).toHaveAttribute("href", "#was-dich-erwartet")
  })

  it("zeigt ein Bild mit Alt-Text", () => {
    render(<Hero />)
    expect(screen.getByRole("img", { name: hero.bildAlt })).toBeInTheDocument()
  })

  it("blendet die erfundene Chat- und Job-Karte für Screenreader aus und kennzeichnet sie als Demo", () => {
    const { container } = render(<Hero />)
    const demoKarten = container.querySelectorAll("[data-demo='true']")
    expect(demoKarten).toHaveLength(2)
    demoKarten.forEach((k) => expect(k).toHaveAttribute("aria-hidden", "true"))
    expect(screen.queryByText(hero.chat.nachricht)).toBeInTheDocument()
    expect(container.textContent).toMatch(/Demo/)
  })
})

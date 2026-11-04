import { render, screen, within } from "@testing-library/react"
import Home from "./page"

describe("Startseite", () => {
  it("hat die Landmarks banner, main und contentinfo", () => {
    render(<Home />)
    expect(screen.getByRole("banner")).toBeInTheDocument()
    expect(screen.getByRole("main")).toHaveAttribute("id", "inhalt")
    expect(screen.getByRole("contentinfo")).toBeInTheDocument()
  })

  it("hat genau eine h1 und h2 je Abschnitt", () => {
    render(<Home />)
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
    const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)
    expect(h2).toEqual(["Was dir das Netzwerk bringt", "Für diese Studiengänge", "Häufige Fragen"])
  })

  it("hat keine Bilder ohne Alt-Text", () => {
    const { container } = render(<Home />)
    container.querySelectorAll("img").forEach((img) => expect(img).toHaveAttribute("alt"))
  })

  it("führt Registrieren und Anmelden zu den Zielseiten", () => {
    render(<Home />)
    const main = within(screen.getByRole("main"))
    expect(main.getByRole("link", { name: "Jetzt registrieren" })).toHaveAttribute("href", "/registrieren")
    expect(main.getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/anmelden")
  })

  it("enthält keine Demo-Daten", () => {
    render(<Home />)
    expect(screen.queryByText(/demo/i)).toBeNull()
  })
})

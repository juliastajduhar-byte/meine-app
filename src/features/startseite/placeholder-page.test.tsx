import { render, screen } from "@testing-library/react"
import { PlaceholderPage } from "./placeholder-page"

describe("PlaceholderPage", () => {
  it("zeigt Titel, Hinweis und Weg zurück", () => {
    render(<PlaceholderPage titel="Impressum" />)
    expect(screen.getByRole("heading", { level: 1, name: "Impressum" })).toBeInTheDocument()
    expect(screen.getByText("Diese Seite folgt in Kürze.")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Zurück zur Startseite" })).toHaveAttribute("href", "/")
  })
})

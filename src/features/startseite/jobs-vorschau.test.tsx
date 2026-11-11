import { render, screen, within } from "@testing-library/react"
import { JobsVorschau } from "./jobs-vorschau"
import { jobs } from "./startseite.content"

describe("JobsVorschau", () => {
  it("zeigt die Beispiel-Jobs mit Titel und Details, jeder führt zur Registrierung", () => {
    render(<JobsVorschau />)
    const liste = screen.getByRole("list")
    const links = within(liste).getAllByRole("link")
    expect(links.length).toBeGreaterThanOrEqual(3)
    expect(links.length).toBeLessThanOrEqual(4)
    links.forEach((l, i) => {
      expect(l).toHaveAttribute("href", "/registrieren")
      expect(l).toHaveTextContent(jobs.eintraege[i].titel)
      expect(l).toHaveTextContent(jobs.eintraege[i].details)
    })
  })

  it("führt mit Alle Jobs zur Registrierung und ist als Demo gekennzeichnet", () => {
    render(<JobsVorschau />)
    expect(screen.getByRole("link", { name: "Alle Jobs" })).toHaveAttribute("href", "/registrieren")
    expect(screen.getByRole("region", { name: jobs.titel })).toHaveTextContent("Demo")
  })
})

import { render, screen, within } from "@testing-library/react"
import { Einstiege } from "./einstiege"

describe("Einstiege", () => {
  it("bietet beschriftete Karten, die direkt in die Bereiche führen (AC-2, AC-3)", () => {
    render(<Einstiege />)
    const bereich = screen.getByRole("region", { name: "Bereiche" })
    const links = within(bereich).getAllByRole("link")
    // The number is decoration (aria-hidden); the accessible name is the area alone.
    const ziele = [
      ["Mitglieder", "/netzwerk"],
      ["Chats", "/chats"],
      ["Wissen & Insights", "/wissen"],
      ["Mein Profil", "/profil"],
    ]
    expect(links).toHaveLength(ziele.length)
    ziele.forEach(([name, href], i) => {
      expect(links[i]).toHaveAccessibleName(name)
      expect(links[i]).toHaveAttribute("href", href)
    })
  })
})

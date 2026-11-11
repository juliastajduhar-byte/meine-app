import { render, screen, within } from "@testing-library/react"
import { WasDichErwartet } from "./was-dich-erwartet"

describe("WasDichErwartet", () => {
  it("hat die h2 und den Anker für den Umschauen-Button", () => {
    const { container } = render(<WasDichErwartet />)
    expect(screen.getByRole("heading", { level: 2, name: "Was dich erwartet" })).toBeInTheDocument()
    expect(container.querySelector("#was-dich-erwartet")).not.toBeNull()
  })

  it("zeigt vier nummerierte Kacheln mit Titel und einem Satz, ohne erfundene Inhalte", () => {
    render(<WasDichErwartet />)
    const kacheln = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(kacheln.map((k) => k.querySelector("b")?.textContent)).toEqual(["Mitglieder", "Chats", "Jobbörse", "Wissen"])
    kacheln.forEach((k) => expect(k.textContent!.length).toBeGreaterThan(20))
    expect(screen.queryByText(/demo/i)).toBeNull()
  })
})

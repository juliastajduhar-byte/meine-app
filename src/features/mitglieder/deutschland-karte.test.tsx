import { fireEvent, render, screen, within } from "@testing-library/react"
import { DeutschlandKarte } from "./deutschland-karte"
import type { StadtPunkt } from "./mitglieder.rules"

const punkte: StadtPunkt[] = [
  { stadt: "Mannheim", staedte: ["Mannheim", "Heidelberg"], anzahl: 12, x: 200, y: 600 },
  { stadt: "Berlin", staedte: ["Berlin"], anzahl: 1, x: 480, y: 280 },
]

describe("DeutschlandKarte", () => {
  it("zeigt je Stadt einen beschrifteten Kreis mit der Zahl, ohne Namen von Personen (AC-5, AC-14)", () => {
    render(<DeutschlandKarte punkte={punkte} ohneKarte={0} ausgewaehlt={null} onAuswahl={vi.fn()} />)
    const mannheim = screen.getByRole("button", { name: "Mannheim und Umgebung, 12 Mitglieder" })
    expect(mannheim).toHaveAttribute("title", "Mannheim, Heidelberg")
    expect(mannheim).toHaveTextContent("12")
    expect(screen.getByRole("button", { name: "Berlin, 1 Mitglied" })).toBeInTheDocument()
    expect(parseInt(mannheim.style.width)).toBeGreaterThan(parseInt(screen.getByRole("button", { name: /Berlin/ }).style.width))
  })

  it("wählt eine Stadt per Klick und hebt sie mit einem zweiten Klick wieder auf (AC-13)", () => {
    const onAuswahl = vi.fn()
    const { rerender } = render(<DeutschlandKarte punkte={punkte} ohneKarte={0} ausgewaehlt={null} onAuswahl={onAuswahl} />)
    fireEvent.click(screen.getByRole("button", { name: /Mannheim/ }))
    expect(onAuswahl).toHaveBeenLastCalledWith("Mannheim")
    rerender(<DeutschlandKarte punkte={punkte} ohneKarte={0} ausgewaehlt="Mannheim" onAuswahl={onAuswahl} />)
    expect(screen.getByRole("button", { name: /Mannheim/ })).toHaveAttribute("aria-pressed", "true")
    fireEvent.click(screen.getByRole("button", { name: /Mannheim/ }))
    expect(onAuswahl).toHaveBeenLastCalledWith(null)
  })

  it("nennt, wer nicht auf der Karte ist (AC-12)", () => {
    render(<DeutschlandKarte punkte={punkte} ohneKarte={3} ausgewaehlt={null} onAuswahl={vi.fn()} />)
    expect(screen.getByText("3 Mitglieder sind nicht auf der Karte – ohne freigegebenen Wohnort oder mit einem kleineren Ort, den die Karte noch nicht kennt.")).toBeInTheDocument()
  })

  it("zeigt einen Hinweis statt einer leeren Karte (EC-1)", () => {
    render(<DeutschlandKarte punkte={[]} ohneKarte={5} ausgewaehlt={null} onAuswahl={vi.fn()} />)
    expect(screen.getByText(/Noch hat niemand aus deiner Auswahl den Wohnort freigegeben/)).toBeInTheDocument()
    expect(within(document.body).queryByRole("list", { name: "Städte mit Mitgliedern" })).toBeNull()
  })
})

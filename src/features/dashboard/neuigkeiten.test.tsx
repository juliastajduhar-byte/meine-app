import { render, screen, within } from "@testing-library/react"
import { demoNeuigkeiten } from "./dashboard.demo"
import { Neuigkeiten } from "./neuigkeiten"

const jetzt = new Date("2026-11-13T12:00:00Z")

describe("Neuigkeiten", () => {
  it("zeigt Name, Beschreibung und Zeitpunkt, höchstens fünf, ohne Links (AC-11, AC-12)", () => {
    const viele = [...demoNeuigkeiten(jetzt), { ...demoNeuigkeiten(jetzt)[0]!, id: "x6" }]
    render(<Neuigkeiten eintraege={viele} demo jetzt={jetzt} />)
    const zeilen = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(zeilen).toHaveLength(5)
    expect(zeilen[0]).toHaveTextContent("Lisa Müller hat eine Alumni-Story geteilt")
    expect(zeilen[0]).toHaveTextContent("vor 2 Stunden")
    expect(screen.queryAllByRole("link")).toHaveLength(0)
    expect(screen.getByText("Demo")).toBeInTheDocument()
  })

  it("zeigt ohne Neuigkeiten einen Leer-Hinweis mit Weg zur ersten Aktion (AC-13)", () => {
    render(<Neuigkeiten eintraege={[]} demo={false} jetzt={jetzt} />)
    expect(screen.getByText(/Noch ist es ruhig im Netzwerk/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Mitglieder finden" })).toHaveAttribute("href", "/dashboard/mitglieder")
    expect(screen.queryByText("Demo")).toBeNull()
  })
})

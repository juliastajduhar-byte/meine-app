import { fireEvent, render, screen } from "@testing-library/react"
import { VorschauFehlergrenze } from "./vorschau-fehlergrenze"

const m = vi.hoisted(() => ({ refresh: vi.fn(), kaputt: true }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }) }))

function Inhalt() {
  if (m.kaputt) throw new Error("Laden fehlgeschlagen")
  return <p>Geladen</p>
}

describe("VorschauFehlergrenze", () => {
  beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}))

  it("zeigt nur für diese Vorschau einen Fehler, der Rest bleibt stehen (AC-7, EC-1)", () => {
    m.kaputt = true
    render(
      <>
        <VorschauFehlergrenze>
          <Inhalt />
        </VorschauFehlergrenze>
        <p>Andere Vorschau</p>
      </>
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Das konnten wir gerade nicht laden.")
    expect(screen.getByText("Andere Vorschau")).toBeInTheDocument()
  })

  it("lädt mit „Erneut versuchen“ neu (AC-7)", () => {
    m.kaputt = true
    render(
      <VorschauFehlergrenze>
        <Inhalt />
      </VorschauFehlergrenze>
    )
    m.kaputt = false
    fireEvent.click(screen.getByRole("button", { name: "Erneut versuchen" }))
    expect(m.refresh).toHaveBeenCalled()
    expect(screen.getByText("Geladen")).toBeInTheDocument()
  })
})

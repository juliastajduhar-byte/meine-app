import { render, screen } from "@testing-library/react"
import { DashboardSeite, KennzahlenLaden, NeuigkeitenLaden } from "./dashboard-seite"

vi.mock("server-only", () => ({}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))

describe("DashboardSeite", () => {
  it("begrüßt mit dem Vornamen und zeigt bei vollständigem Profil keinen Hinweis (AC-1, AC-6)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: true }} />)
    expect(screen.getByRole("heading", { level: 1, name: "Willkommen zurück, Lea!" })).toBeInTheDocument()
    expect(screen.getByText(/Hier findest du deine Chats, Gruppen und Kontakte/)).toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "Profil vervollständigen" })).toBeNull()
  })

  it("lässt den Namen weg und erinnert an das unvollständige Profil (EC-2, AC-6)", () => {
    render(<DashboardSeite profil={{ vorname: null, vollstaendig: false }} />)
    expect(screen.getByRole("heading", { level: 1, name: "Willkommen zurück!" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Profil vervollständigen" })).toHaveAttribute("href", "/profil")
  })

  it("zeigt Lade-Platzhalter, solange Zahlen und Neuigkeiten laden (AC-7)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: true }} />)
    expect(screen.getByRole("status", { name: "Zahlen werden geladen …" })).toBeInTheDocument()
    expect(screen.getByRole("status", { name: "Neuigkeiten werden geladen …" })).toBeInTheDocument()
  })

  it("lädt Kennzahlen und Neuigkeiten als gekennzeichnete Demo-Daten (AC-10, AC-11, AC-12)", async () => {
    render(
      <>
        {await KennzahlenLaden()}
        {await NeuigkeitenLaden()}
      </>
    )
    expect(screen.getByText("Aktive Chats")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Neuigkeiten aus dem Netzwerk" })).toBeInTheDocument()
    expect(screen.getAllByText("Demo")).toHaveLength(2)
  })
})

import { render, screen } from "@testing-library/react"
import { DashboardSeite, KennzahlenLaden } from "./dashboard-seite"

vi.mock("server-only", () => ({}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock("@/features/chats/chats.data", () => ({
  chatKennzahlen: async () => ({ aktiveChats: 3, gruppenchats: 2, mitglieder: 41 }),
  meineChats: async () => [],
}))
vi.mock("@/features/wissen/wissen.data", () => ({ neuesteBeitraege: async () => [] }))

describe("DashboardSeite", () => {
  it("begrüßt mit dem Vornamen und zeigt bei vollständigem Profil keinen Hinweis (AC-1, AC-6)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: true }} />)
    expect(screen.getByRole("heading", { level: 1, name: "Willkommen zurück, Lea!" })).toBeInTheDocument()
    const text = screen.getByText("Schön, dass du da bist. Hier findest du deine Chats, Gruppen und Kontakte.")
    expect(text).not.toHaveClass("max-w-[46ch]")
    expect(text).toHaveClass("md:whitespace-nowrap")
    expect(screen.queryByText("Neuigkeiten aus dem Netzwerk")).toBeNull()
    expect(screen.queryByRole("link", { name: "Profil vervollständigen" })).toBeNull()
  })

  it("lässt den Namen weg und erinnert an das unvollständige Profil (EC-2, AC-6)", () => {
    render(<DashboardSeite profil={{ vorname: null, vollstaendig: false }} />)
    expect(screen.getByRole("heading", { level: 1, name: "Willkommen zurück!" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Profil vervollständigen" })).toHaveAttribute("href", "/profil")
  })

  it("zeigt Lade-Platzhalter, solange Zahlen und Chats laden (AC-7)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: true }} />)
    expect(screen.getByRole("status", { name: "Zahlen werden geladen …" })).toBeInTheDocument()
    expect(screen.getByRole("status", { name: "Chats werden geladen …" })).toBeInTheDocument()
    expect(screen.getByRole("status", { name: "Beiträge werden geladen …" })).toBeInTheDocument()
  })

  it("lädt die echten Kennzahlen ohne Demo-Kennzeichnung (AC-10)", async () => {
    render(await KennzahlenLaden())
    expect(screen.getByText("Aktive Chats")).toBeInTheDocument()
    expect(screen.getByText("41")).toBeInTheDocument()
    expect(screen.queryByText("Demo")).toBeNull()
  })
})

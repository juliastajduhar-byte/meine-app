import { render, screen } from "@testing-library/react"
import { DashboardSeite } from "./dashboard-seite"

vi.mock("server-only", () => ({}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
// Async server components cannot render in jsdom; the preview's own test covers its content.
vi.mock("./vorschau", () => ({
  Vorschau: ({ titel, id }: { titel: string; id: string }) => <h3 id={id}>{titel}</h3>,
}))

describe("DashboardSeite", () => {
  it("begrüßt mit dem Vornamen und zeigt bei vollständigem Profil keinen Hinweis (AC-1, AC-6)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: true }} />)
    expect(screen.getByRole("heading", { level: 1, name: "Hallo, Lea!" })).toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "Profil vervollständigen" })).toBeNull()
  })

  it("sagt „Hallo!“ ohne Namen und erinnert an das unvollständige Profil (EC-2, AC-6)", () => {
    render(<DashboardSeite profil={{ vorname: null, vollstaendig: false }} />)
    expect(screen.getByRole("heading", { level: 1, name: "Hallo!" })).toBeInTheDocument()
    expect(screen.getByText(/Dein Profil ist noch nicht vollständig/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Profil vervollständigen" })).toHaveAttribute("href", "/profil")
  })

  it("zeigt die Bereiche und zwei kleine Vorschauen unter „Neues für dich“ (AC-2, AC-4)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: true }} />)
    expect(screen.getByRole("region", { name: "Bereiche" })).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Neues für dich" })).toBeInTheDocument()
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Nachrichten",
      "Alumni-Stories & Beiträge",
    ])
  })
})

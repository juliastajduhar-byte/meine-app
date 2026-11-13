import { render } from "@testing-library/react"
import { Rueckmeldung } from "./rueckmeldung"

const m = vi.hoisted(() => ({ suche: "", replace: vi.fn(), success: vi.fn() }))
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(m.suche),
  usePathname: () => "/",
  useRouter: () => ({ replace: m.replace }),
}))
vi.mock("sonner", () => ({ toast: { success: m.success } }))

describe("Rueckmeldung", () => {
  beforeEach(() => {
    m.replace.mockReset()
    m.success.mockReset()
  })

  it("zeigt nach dem Abmelden eine Bestätigung und räumt die Adresse auf (AC-7)", () => {
    m.suche = "hinweis=abgemeldet"
    render(<Rueckmeldung />)
    expect(m.success).toHaveBeenCalledWith("Du bist abgemeldet.", { id: "hinweis-abgemeldet" })
    expect(m.replace).toHaveBeenCalledWith("/", { scroll: false })
  })

  it("behält andere Parameter", () => {
    m.suche = "hinweis=geloescht&x=1"
    render(<Rueckmeldung />)
    expect(m.success).toHaveBeenCalledWith("Dein Konto ist gelöscht.", { id: "hinweis-geloescht" })
    expect(m.replace).toHaveBeenCalledWith("/?x=1", { scroll: false })
  })

  it("ignoriert unbekannte Hinweise", () => {
    m.suche = "hinweis=irgendwas"
    render(<Rueckmeldung />)
    expect(m.success).not.toHaveBeenCalled()
    expect(m.replace).not.toHaveBeenCalled()
  })
})

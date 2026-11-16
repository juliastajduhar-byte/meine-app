import { render, screen, within } from "@testing-library/react"
import { SiteHeader } from "./site-header"

const m = vi.hoisted(() => ({ nutzer: null as null | { id: string; email: string } }))
vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: async () => m.nutzer }))
vi.mock("@/lib/supabase/abmelden", () => ({ abmelden: vi.fn() }))
vi.mock("@/lib/supabase/profilfoto", () => ({ kopfzeilenProfil: async () => ({ initialen: "LW", fotoAdresse: null }) }))
vi.mock("next/navigation", () => ({ usePathname: () => "/wissen" }))

async function kopfzeile() {
  render(await SiteHeader())
  return screen.getByRole("banner")
}

describe("SiteHeader", () => {
  it("zeigt Ausgeloggten Logo, Anmelden und Registrieren; das Logo führt zur Startseite (AC-1, AC-4)", async () => {
    m.nutzer = null
    const kopf = within(await kopfzeile())
    const logo = kopf.getByRole("link", { name: "digital.connect – zur Startseite" })
    expect(logo).toHaveAttribute("href", "/")
    // The wordmark: black text, the dot in red.
    expect(logo).toHaveTextContent("digital.connect")
    expect(logo.querySelector(".text-primary")).toHaveTextContent(".")
    expect(kopf.getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/anmelden")
    expect(kopf.getByRole("link", { name: "Registrieren" })).toHaveAttribute("href", "/registrieren")
    expect(kopf.queryByRole("navigation", { name: "Hauptnavigation" })).toBeNull()
  })

  it("zeigt Eingeloggten Navigation, Profilkreis und Menü-Button statt Anmelden; Logo führt zum Dashboard (AC-2, AC-4)", async () => {
    m.nutzer = { id: "u-1", email: "lea@web.de" }
    const kopf = within(await kopfzeile())
    expect(kopf.getByRole("link", { name: "digital.connect – zum Dashboard" })).toHaveAttribute("href", "/dashboard")
    expect(kopf.getByRole("navigation", { name: "Hauptnavigation" })).toBeInTheDocument()
    expect(kopf.getByRole("link", { name: "Wissen & Insights" })).toHaveAttribute("aria-current", "page")
    expect(kopf.getByRole("link", { name: "Mein Profil" })).toHaveAttribute("href", "/profil")
    expect(kopf.getByRole("link", { name: "Mein Profil" })).toHaveTextContent("LW")
    expect(kopf.getByRole("button", { name: "Menü" })).toBeInTheDocument()
    expect(kopf.queryByRole("link", { name: "Anmelden" })).toBeNull()
    expect(kopf.queryByRole("link", { name: "Registrieren" })).toBeNull()
  })
})

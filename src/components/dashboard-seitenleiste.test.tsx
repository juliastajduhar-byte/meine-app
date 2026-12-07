import { render, screen, within } from "@testing-library/react"
import { DashboardSeitenleiste, istBereichAktiv } from "./dashboard-seitenleiste"

const pfad = vi.hoisted(() => ({ wert: "/dashboard" }))
vi.mock("next/navigation", () => ({ usePathname: () => pfad.wert }))

describe("DashboardSeitenleiste", () => {
  it("zeigt die fünf Einträge in fester Reihenfolge, ohne Profil oder Einstellungen (AC-11)", () => {
    render(<DashboardSeitenleiste />)
    const nav = screen.getByRole("navigation", { name: "Dashboard-Bereich" })
    const links = within(nav).getAllByRole("link")
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Übersicht", "/dashboard"],
      ["Mitglieder", "/dashboard/mitglieder"],
      ["Chats", "/dashboard/chats"],
      ["Gruppenchats", "/dashboard/gruppenchats"],
      ["Beiträge", "/dashboard/beitraege"],
    ])
  })

  it("markiert die aktuelle Unterseite für Screenreader, auch in einem einzelnen Chat (AC-13)", () => {
    pfad.wert = "/dashboard/chats/42"
    render(<DashboardSeitenleiste />)
    expect(screen.getByRole("link", { name: "Chats" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Übersicht" })).not.toHaveAttribute("aria-current")
  })

  it("markiert „Beiträge“ auf allen Beitragsseiten (AC-16)", () => {
    for (const wert of ["/dashboard/beitraege", "/dashboard/beitraege/neu", "/dashboard/beitraege/7/bearbeiten"]) {
      pfad.wert = wert
      const { unmount } = render(<DashboardSeitenleiste />)
      expect(screen.getByRole("link", { name: "Beiträge" })).toHaveAttribute("aria-current", "page")
      unmount()
    }
  })

  it("markiert die Übersicht nur auf sich selbst", () => {
    expect(istBereichAktiv("/dashboard", "/dashboard")).toBe(true)
    expect(istBereichAktiv("/dashboard/mitglieder", "/dashboard")).toBe(false)
    expect(istBereichAktiv("/dashboard/gruppenchats", "/dashboard/chats")).toBe(false)
  })

  it("zeigt neben „Chats“ die Zahl ungelesener Chats (PROJ-7 AC-10)", () => {
    pfad.wert = "/dashboard"
    render(<DashboardSeitenleiste ungelesen={3} />)
    expect(screen.getByRole("link", { name: /Chats/ })).toHaveTextContent("3 ungelesen")
    expect(screen.getByRole("link", { name: /Gruppenchats/ })).not.toHaveTextContent("ungelesen")
  })
})

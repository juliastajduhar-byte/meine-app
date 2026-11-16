import { render, screen, within } from "@testing-library/react"
import { DashboardSeitenleiste, istBereichAktiv } from "./dashboard-seitenleiste"

const pfad = vi.hoisted(() => ({ wert: "/dashboard" }))
vi.mock("next/navigation", () => ({ usePathname: () => pfad.wert }))

describe("DashboardSeitenleiste", () => {
  it("zeigt die vier Unterseiten beschriftet und ohne Profil oder Einstellungen (AC-11)", () => {
    render(<DashboardSeitenleiste />)
    const nav = screen.getByRole("navigation", { name: "Dashboard-Bereich" })
    const links = within(nav).getAllByRole("link")
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Dashboard", "/dashboard"],
      ["Chats", "/dashboard/chats"],
      ["Gruppenchats", "/dashboard/gruppenchats"],
      ["Mitgliederverzeichnis", "/dashboard/mitglieder"],
    ])
  })

  it("markiert die aktuelle Unterseite für Screenreader, auch in einem einzelnen Chat (AC-13)", () => {
    pfad.wert = "/dashboard/chats/42"
    render(<DashboardSeitenleiste />)
    expect(screen.getByRole("link", { name: "Chats" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current")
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

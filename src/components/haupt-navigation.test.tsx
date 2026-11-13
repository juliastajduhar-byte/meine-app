import { fireEvent, render, screen } from "@testing-library/react"
import { HauptNavigation, istAktiv } from "./haupt-navigation"

const pfad = vi.hoisted(() => ({ wert: "/dashboard" }))
vi.mock("next/navigation", () => ({ usePathname: () => pfad.wert }))

describe("HauptNavigation", () => {
  it("zeigt Dashboard, Mein Profil und Wissen & Insights, ohne Jobbörse (AC-2)", () => {
    render(<HauptNavigation />)
    const nav = screen.getByRole("navigation", { name: "Hauptnavigation" })
    const links = Array.from(nav.querySelectorAll("a")).map((a) => [a.textContent, a.getAttribute("href")])
    expect(links).toEqual([
      ["Dashboard", "/dashboard"],
      ["Mein Profil", "/profil"],
      ["Wissen & Insights", "/wissen"],
    ])
    expect(screen.queryByText(/Jobbörse/)).toBeNull()
  })

  it("markiert den aktuellen Bereich, auch auf Unterseiten, für Screenreader (AC-3)", () => {
    pfad.wert = "/wissen/beitrag-1"
    render(<HauptNavigation />)
    expect(screen.getByRole("link", { name: "Wissen & Insights" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current")
  })

  it("meldet einen Klick, damit das mobile Menü sich schließen kann", () => {
    const onNavigieren = vi.fn()
    render(<HauptNavigation variante="liste" onNavigieren={onNavigieren} />)
    fireEvent.click(screen.getByRole("link", { name: "Mein Profil" }))
    expect(onNavigieren).toHaveBeenCalled()
  })

  it("verwechselt ähnliche Pfade nicht", () => {
    expect(istAktiv("/profilbild", "/profil")).toBe(false)
    expect(istAktiv("/profil", "/profil")).toBe(true)
  })
})

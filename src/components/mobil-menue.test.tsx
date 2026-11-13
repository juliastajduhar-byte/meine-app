import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MobilMenue } from "./mobil-menue"

const abmelden = vi.hoisted(() => vi.fn())
vi.mock("@/lib/supabase/abmelden", () => ({ abmelden }))
vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }))

describe("MobilMenue", () => {
  it("öffnet über einen beschrifteten Menü-Button eine Schublade mit Navigation und Konto (AC-5)", async () => {
    render(<MobilMenue email="lea@web.de" />)
    fireEvent.click(screen.getByRole("button", { name: "Menü" }))
    const schublade = await screen.findByRole("dialog", { name: "Menü" })
    expect(schublade).toHaveTextContent("Angemeldet als lea@web.de")
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Mein Konto" })).toHaveAttribute("href", "/konto")
    expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument()
  })

  it("schließt per Esc-Taste (AC-5)", async () => {
    render(<MobilMenue email="lea@web.de" />)
    fireEvent.click(screen.getByRole("button", { name: "Menü" }))
    const schublade = await screen.findByRole("dialog")
    fireEvent.keyDown(schublade, { key: "Escape" })
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("schließt nach einem Klick auf einen Navigationspunkt", async () => {
    render(<MobilMenue email="lea@web.de" />)
    fireEvent.click(screen.getByRole("button", { name: "Menü" }))
    fireEvent.click(await screen.findByRole("link", { name: "Mein Profil" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("meldet über ein Formular ab (AC-7)", async () => {
    render(<MobilMenue email="lea@web.de" />)
    fireEvent.click(screen.getByRole("button", { name: "Menü" }))
    await act(async () => fireEvent.click(await screen.findByRole("button", { name: "Abmelden" })))
    await waitFor(() => expect(abmelden).toHaveBeenCalled())
  })
})

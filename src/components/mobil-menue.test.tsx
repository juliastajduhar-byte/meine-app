import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MobilMenue } from "./mobil-menue"

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }))

describe("MobilMenue", () => {
  it("öffnet über einen beschrifteten Menü-Button eine Schublade mit Navigation und Konto (AC-5)", async () => {
    render(<MobilMenue email="lea@web.de" />)
    fireEvent.click(screen.getByRole("button", { name: "Menü" }))
    const schublade = await screen.findByRole("dialog", { name: "Menü" })
    expect(schublade).toHaveTextContent("Angemeldet als lea@web.de")
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Mein Profil" })).toHaveAttribute("href", "/profil")
    expect(screen.queryByRole("button", { name: "Abmelden" })).toBeNull()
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
    fireEvent.click(await screen.findByRole("link", { name: "Wissen & Insights" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("schließt auch beim Weg zu Mein Profil", async () => {
    render(<MobilMenue email="lea@web.de" />)
    fireEvent.click(screen.getByRole("button", { name: "Menü" }))
    fireEvent.click(await screen.findByRole("link", { name: "Mein Profil" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })
})

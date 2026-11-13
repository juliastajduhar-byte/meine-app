import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { KontoEinstellungen } from "./konto-einstellungen"

const m = vi.hoisted(() => ({ abmelden: vi.fn(), kontoLoeschenAktion: vi.fn() }))
vi.mock("./konto.actions", () => ({ kontoLoeschenAktion: m.kontoLoeschenAktion }))
vi.mock("@/lib/supabase/abmelden", () => ({ abmelden: m.abmelden }))

describe("KontoEinstellungen", () => {
  it("bietet den Download der eigenen Daten an (AC-14)", () => {
    render(<KontoEinstellungen />)
    const link = screen.getByRole("link", { name: "Herunterladen" })
    expect(link).toHaveAttribute("href", "/konto/export")
    expect(link).toHaveAttribute("download")
  })

  it("meldet per Formular ab (AC-5)", async () => {
    render(<KontoEinstellungen />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Abmelden" })))
    await waitFor(() => expect(m.abmelden).toHaveBeenCalled())
  })

  it("löscht das Konto erst nach der zweiten Bestätigung im Dialog (AC-13)", async () => {
    m.kontoLoeschenAktion.mockResolvedValue({ status: "leer" })
    render(<KontoEinstellungen />)
    fireEvent.click(screen.getByRole("button", { name: "Konto löschen" }))
    expect(m.kontoLoeschenAktion).not.toHaveBeenCalled()
    expect(await screen.findByRole("alertdialog", { name: "Konto wirklich löschen?" })).toBeInTheDocument()
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Endgültig löschen" })))
    await waitFor(() => expect(m.kontoLoeschenAktion).toHaveBeenCalled())
  })

  it("lässt den Dialog offen, bis der Server antwortet – sonst verschwindet das Formular vor dem Absenden", async () => {
    m.kontoLoeschenAktion.mockReset().mockReturnValue(new Promise(() => {}))
    render(<KontoEinstellungen />)
    fireEvent.click(screen.getByRole("button", { name: "Konto löschen" }))
    const endgueltig = await screen.findByRole("button", { name: "Endgültig löschen" })
    expect(endgueltig).toHaveAttribute("type", "submit")
    await act(async () => fireEvent.click(endgueltig))
    expect(screen.getByRole("alertdialog", { name: "Konto wirklich löschen?" })).toBeInTheDocument()
    await waitFor(() => expect(m.kontoLoeschenAktion).toHaveBeenCalled())
    expect(screen.getByRole("button", { name: /Wird gelöscht/ })).toBeDisabled()
  })

  it("lässt den Löschdialog folgenlos abbrechen", async () => {
    m.kontoLoeschenAktion.mockReset()
    render(<KontoEinstellungen />)
    fireEvent.click(screen.getByRole("button", { name: "Konto löschen" }))
    fireEvent.click(await screen.findByRole("button", { name: "Abbrechen" }))
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(m.kontoLoeschenAktion).not.toHaveBeenCalled()
  })
})

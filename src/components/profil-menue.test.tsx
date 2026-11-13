import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { ProfilMenue } from "./profil-menue"

const abmelden = vi.hoisted(() => vi.fn())
vi.mock("@/lib/supabase/abmelden", () => ({ abmelden }))

function oeffnen() {
  const knopf = screen.getByRole("button", { name: /Profilmenü öffnen/ })
  fireEvent.keyDown(knopf, { key: "Enter" })
}

describe("ProfilMenue", () => {
  beforeEach(() => abmelden.mockReset())

  it("zeigt den Anfangsbuchstaben und nennt die Adresse im Button-Namen (AC-2)", () => {
    render(<ProfilMenue email="lea@web.de" />)
    expect(screen.getByRole("button", { name: "Profilmenü öffnen (lea@web.de)" })).toHaveTextContent("l")
  })

  it("bietet Mein Konto und Abmelden; die lange Adresse ist gekürzt, aber vollständig lesbar (EC-2)", async () => {
    const lang = "eine.sehr.lange.adresse.die.nicht.in.den.header.passt@beispiel-hochschule.de"
    render(<ProfilMenue email={lang} />)
    oeffnen()
    expect(await screen.findByRole("menuitem", { name: "Mein Konto" })).toHaveAttribute("href", "/konto")
    expect(screen.getByRole("menuitem", { name: "Abmelden" })).toBeInTheDocument()
    const label = screen.getByText(lang)
    expect(label).toHaveAttribute("title", lang)
    expect(label.className).toContain("truncate")
  })

  it("schickt beim Abmelden das Formular ab, auch wenn sich das Menü schließt (AC-7)", async () => {
    render(<ProfilMenue email="lea@web.de" />)
    oeffnen()
    const eintrag = await screen.findByRole("menuitem", { name: "Abmelden" })
    await act(async () => fireEvent.click(eintrag))
    await waitFor(() => expect(abmelden).toHaveBeenCalled())
  })
})

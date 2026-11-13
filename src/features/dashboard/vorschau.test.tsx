import { render, screen, within } from "@testing-library/react"
import { VorschauInhalt } from "./vorschau"
import type { VorschauDaten } from "./vorschau-quellen"

const leer = { text: "Noch keine Nachrichten.", aktion: { label: "Mitglieder finden", href: "/netzwerk" } }

async function zeige(daten: VorschauDaten) {
  render(await VorschauInhalt({ titelId: "t", laden: async () => daten, leer, alleHref: "/chats" }))
}

const eintrag = (n: number) => ({ id: String(n), titel: `Nachricht ${n}`, zusatz: "von Lea", href: `/chats/${n}` })

describe("VorschauInhalt", () => {
  it("zeigt höchstens drei Einträge als Links und „Alle ansehen“ (AC-4)", async () => {
    await zeige({ eintraege: [1, 2, 3, 4].map(eintrag) })
    const liste = screen.getByRole("list")
    expect(within(liste).getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual(["/chats/1", "/chats/2", "/chats/3"])
    expect(screen.getByRole("link", { name: "Alle ansehen" })).toHaveAttribute("href", "/chats")
  })

  it("zeigt ohne Inhalte den Leer-Hinweis mit Weg zur ersten Aktion, keine Demo (AC-5)", async () => {
    await zeige({ eintraege: [] })
    expect(screen.getByText("Noch keine Nachrichten.")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Mitglieder finden" })).toHaveAttribute("href", "/netzwerk")
    expect(screen.queryByRole("list")).toBeNull()
  })

  it("kürzt die Zahl ungelesener Nachrichten auf „99+“ (EC-3)", async () => {
    await zeige({ eintraege: [eintrag(1)], ungelesen: 140 })
    expect(screen.getByText("99+ ungelesen")).toBeInTheDocument()
  })
})

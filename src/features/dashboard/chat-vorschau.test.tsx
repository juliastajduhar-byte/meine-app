import { render, screen, within } from "@testing-library/react"
import type { ChatEintrag } from "@/features/chats/chats.data"
import { ChatVorschau, ungeleseneChats, zusammenfassung } from "./chat-vorschau"

const jetzt = new Date("2026-11-16T12:00:00Z")
const chat = (id: string, werte: Partial<ChatEintrag> = {}): ChatEintrag => ({
  id,
  art: "einzel",
  name: `Person ${id}`,
  partnerId: `u-${id}`,
  fotoAdresse: null,
  letzteNachricht: `Nachricht ${id}`,
  letzteNachrichtAm: "2026-11-16T10:00:00Z",
  vonMir: false,
  ungelesen: true,
  stumm: false,
  ...werte,
})

describe("ChatVorschau", () => {
  it("nimmt nur ungelesene, nicht stumme Chats (AC-15)", () => {
    const liste = [chat("1", { ungelesen: false }), chat("2", { stumm: true }), chat("3")]
    expect(ungeleseneChats(liste).map((c) => c.id)).toEqual(["3"])
  })

  it("fasst die Zahl in einem Satz zusammen", () => {
    expect(zusammenfassung(0)).toBe("Du hast keine ungelesenen Nachrichten.")
    expect(zusammenfassung(1)).toBe("Du hast 1 ungelesenen Chat.")
    expect(zusammenfassung(4)).toBe("Du hast 4 ungelesene Chats.")
  })

  it("nennt, von wem die ungelesene Nachricht ist, und verlinkt den Chat (AC-15)", () => {
    render(
      <ChatVorschau
        chats={[chat("1", { name: "Lisa Müller", letzteNachricht: "Hast du Zeit?" }), chat("g", { art: "gruppe", name: "MMK 2023" }), chat("x", { ungelesen: false })]}
        jetzt={jetzt}
      />
    )
    const bereich = within(screen.getByRole("region", { name: "Deine ungelesenen Chats" }))
    expect(bereich.getByText("Du hast 2 ungelesene Chats.")).toBeInTheDocument()
    const lisa = bereich.getByRole("link", { name: /Ungelesene Nachricht von Lisa Müller/ })
    expect(lisa).toHaveAttribute("href", "/dashboard/chats/1")
    expect(lisa).toHaveTextContent("Hast du Zeit?")
    expect(lisa).toHaveTextContent("vor 2 Stunden")
    expect(bereich.getByRole("link", { name: /Ungelesene Nachricht in MMK 2023/ })).toHaveAttribute("href", "/dashboard/gruppenchats/g")
    expect(bereich.queryByText(/Person x/)).toBeNull()
  })

  it("zeigt höchstens drei und verweist auf den Rest", () => {
    render(<ChatVorschau chats={["1", "2", "3", "4", "5"].map((id) => chat(id))} jetzt={jetzt} />)
    expect(within(screen.getByRole("region")).getAllByRole("listitem")).toHaveLength(3)
    expect(screen.getByText("und 2 weitere in „Alle Chats\"")).toBeInTheDocument()
  })

  it("sagt, wenn alles gelesen ist, und lädt ohne Chats zum Verzeichnis ein", () => {
    const { unmount } = render(<ChatVorschau chats={[chat("1", { ungelesen: false })]} jetzt={jetzt} />)
    expect(screen.getByText("Du hast keine ungelesenen Nachrichten.")).toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "Mitglieder finden" })).toBeNull()
    unmount()
    render(<ChatVorschau chats={[]} jetzt={jetzt} />)
    expect(screen.getByRole("link", { name: "Mitglieder finden" })).toHaveAttribute("href", "/dashboard/mitglieder")
  })
})

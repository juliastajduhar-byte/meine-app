import { render, screen, within } from "@testing-library/react"
import type { ChatEintrag } from "@/features/chats/chats.data"
import { ChatVorschau, offeneChats } from "./chat-vorschau"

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
  ungelesen: false,
  stumm: false,
  ...werte,
})

describe("ChatVorschau", () => {
  it("zeigt bis zu drei Chats, ungelesene zuerst, stumme nicht als ungelesen (AC-15)", () => {
    const liste = [chat("1"), chat("2"), chat("3", { ungelesen: true, stumm: true }), chat("4", { ungelesen: true })]
    expect(offeneChats(liste).map((c) => c.id)).toEqual(["4", "1", "2"])
  })

  it("verlinkt jeden Chat mit Name, letzter Nachricht und Zeit (AC-15)", () => {
    render(<ChatVorschau chats={[chat("1", { ungelesen: true, name: "Lisa Müller" }), chat("g", { art: "gruppe", name: "MMK 2023", vonMir: true, letzteNachricht: "Bis morgen" })]} jetzt={jetzt} />)
    const bereich = within(screen.getByRole("region", { name: "Deine Chats" }))
    const lisa = bereich.getByRole("link", { name: /Lisa Müller/ })
    expect(lisa).toHaveAttribute("href", "/dashboard/chats/1")
    expect(lisa).toHaveTextContent("vor 2 Stunden")
    expect(lisa).toHaveTextContent("ungelesen")
    expect(bereich.getByRole("link", { name: /MMK 2023/ })).toHaveAttribute("href", "/dashboard/gruppenchats/g")
    expect(bereich.getByRole("link", { name: /MMK 2023/ })).toHaveTextContent("Du: Bis morgen")
    expect(bereich.getByRole("link", { name: "Alle Chats" })).toHaveAttribute("href", "/dashboard/chats")
  })

  it("lädt ohne Chats zum Mitgliederverzeichnis ein", () => {
    render(<ChatVorschau chats={[]} jetzt={jetzt} />)
    expect(screen.getByRole("link", { name: "Mitglieder finden" })).toHaveAttribute("href", "/dashboard/mitglieder")
    expect(screen.queryByRole("link", { name: "Alle Chats" })).toBeNull()
  })
})

import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { ChatFenster } from "./chat-fenster"
import type { ChatDetail, Nachricht } from "./chats.data"

const m = vi.hoisted(() => ({
  refresh: vi.fn(),
  senden: vi.fn(),
  gelesen: vi.fn(),
  stumm: vi.fn(),
  verlassen: vi.fn(),
  aeltere: vi.fn(),
  melden: vi.fn(),
  echtzeit: undefined as undefined | { beiNachricht: (n: Nachricht) => void },
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }) }))
vi.mock("./use-echtzeit", () => ({ useEchtzeit: (o: { beiNachricht: (n: Nachricht) => void }) => (m.echtzeit = o) }))
vi.mock("./chats.actions", () => ({
  nachrichtSenden: m.senden,
  alsGelesenMarkieren: m.gelesen,
  stummschalten: m.stumm,
  gruppeVerlassen: m.verlassen,
  aeltereLaden: m.aeltere,
  personMelden: m.melden,
}))

const n = (id: number, absender: string | null, text: string): Nachricht => ({
  id,
  chat_id: "c1",
  absender_id: absender,
  text,
  client_id: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
  erstellt_am: `2026-11-16T10:0${id}:00Z`,
})

const einzel: ChatDetail = {
  id: "c1",
  art: "einzel",
  name: "Lisa Müller",
  kategorie: null,
  beschreibung: null,
  partner: { id: "u-2", name: "Lisa Müller", fotoAdresse: null },
  teilnehmer: [{ id: "u-2", name: "Lisa Müller", fotoAdresse: null }],
  ichBinVerwalter: false,
  stumm: false,
  nachrichten: [n(1, "u-2", "Hey Lea!"), n(2, "u-1", "Hallo Lisa"), n(3, "u-2", "<b>fett?</b>")],
  weitereAeltere: false,
}

function zeige(chat: ChatDetail = einzel) {
  return render(<ChatFenster chat={chat} ichId="u-1" zurueck={{ href: "/dashboard/chats", label: "Zurück zu den Chats" }} />)
}

beforeEach(() => {
  Object.values(m).forEach((f) => typeof f === "function" && f.mockReset())
  m.gelesen.mockResolvedValue(undefined)
})

describe("ChatFenster", () => {
  it("zeigt den Verlauf: eigene rechts, empfangene links, HTML als Text (AC-2, AC-13, EC-7)", () => {
    zeige()
    const verlauf = within(screen.getByRole("list", { name: "Nachrichten" }))
    const eigene = verlauf.getByText("Hallo Lisa").closest("li")!.querySelector(".justify-end")
    expect(eigene).not.toBeNull()
    expect(verlauf.getByText("Hey Lea!").closest("li")!.querySelector(".justify-start")).not.toBeNull()
    expect(verlauf.getByText("<b>fett?</b>")).toBeInTheDocument()
    expect(document.querySelector("b")).toBeNull()
    expect(m.gelesen).toHaveBeenCalledWith("c1")
  })

  it("zeigt bei einem leeren Chat „Schreib die erste Nachricht“ (EC-5)", () => {
    zeige({ ...einzel, nachrichten: [] })
    expect(screen.getByText("Schreib die erste Nachricht.")).toBeInTheDocument()
  })

  it("sendet mit Enter, zeigt die Nachricht sofort und dann bestätigt (AC-3)", async () => {
    let fertig!: (wert: unknown) => void
    m.senden.mockReturnValue(new Promise((r) => (fertig = r)))
    zeige()
    const feld = screen.getByRole("textbox", { name: "Nachricht schreiben" })
    fireEvent.change(feld, { target: { value: "Bis morgen!" } })
    fireEvent.keyDown(feld, { key: "Enter" })
    expect(await screen.findByText("Wird gesendet …")).toBeInTheDocument()
    expect(m.senden.mock.calls[0]![0]).toMatchObject({ chatId: "c1", text: "Bis morgen!" })
    await act(async () => fertig({ status: "gesendet", nachricht: { ...n(4, "u-1", "Bis morgen!"), client_id: m.senden.mock.calls[0]![0].clientId } }))
    expect(screen.queryByText("Wird gesendet …")).toBeNull()
    expect(screen.getAllByText("Bis morgen!")).toHaveLength(1)
  })

  it("sendet nichts Leeres (AC-9)", () => {
    zeige()
    fireEvent.click(screen.getByRole("button", { name: "Senden" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Schreib erst etwas")
    expect(m.senden).not.toHaveBeenCalled()
  })

  it("behält den Text bei einem Fehler und sendet ihn mit derselben ID erneut (EC-1, EC-2)", async () => {
    m.senden.mockRejectedValueOnce(new Error("offline"))
    zeige()
    const feld = screen.getByRole("textbox", { name: "Nachricht schreiben" })
    fireEvent.change(feld, { target: { value: "Bist du da?" } })
    await act(async () => fireEvent.keyDown(feld, { key: "Enter" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Nicht gesendet")
    m.senden.mockResolvedValue({ status: "gesendet", nachricht: { ...n(5, "u-1", "Bist du da?"), client_id: m.senden.mock.calls[0]![0].clientId } })
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "erneut versuchen" })))
    expect(m.senden.mock.calls[1]![0].clientId).toBe(m.senden.mock.calls[0]![0].clientId)
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
  })

  it("zeigt neue Nachrichten ohne Neuladen, jede nur einmal (AC-4)", () => {
    zeige()
    act(() => m.echtzeit!.beiNachricht(n(6, "u-2", "Neu aus Echtzeit")))
    act(() => m.echtzeit!.beiNachricht(n(6, "u-2", "Neu aus Echtzeit")))
    expect(screen.getAllByText("Neu aus Echtzeit")).toHaveLength(1)
  })

  it("bietet Stummschalten und Melden im Menü (AC-11, AC-23)", async () => {
    m.stumm.mockResolvedValue({ status: "erfolg" })
    zeige()
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByRole("menuitem", { name: "Stummschalten" }))
    expect(m.stumm).toHaveBeenCalledWith("c1", true)
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByRole("menuitem", { name: "Lisa Müller melden" }))
    expect(await screen.findByRole("dialog", { name: "Lisa Müller melden" })).toHaveTextContent("erfährt nicht")
  })

  it("zeigt in Gruppen Absender und „Gruppe verlassen“, gelöschte als „Ehemaliges Mitglied“ (AC-7, AC-12)", async () => {
    zeige({
      ...einzel,
      art: "gruppe",
      name: "MMK 2023",
      partner: null,
      nachrichten: [n(1, "u-2", "Hallo Gruppe"), n(2, null, "Alte Nachricht")],
    })
    expect(screen.getByText("Lisa Müller")).toBeInTheDocument()
    expect(screen.getByText("Ehemaliges Mitglied")).toBeInTheDocument()
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByRole("menuitem", { name: "Gruppe verlassen" }))
    expect(m.verlassen).toHaveBeenCalledWith("c1")
  })
})

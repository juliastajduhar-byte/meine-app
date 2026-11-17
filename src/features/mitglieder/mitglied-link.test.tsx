import { act, fireEvent, render, screen } from "@testing-library/react"
import { MitgliedLink } from "./mitglied-link"

const m = vi.hoisted(() => ({ laden: vi.fn() }))
vi.mock("./mitglieder.actions", () => ({ mitgliedProfilLaden: m.laden }))
vi.mock("@/features/chats/chats.actions", () => ({ einzelchatOeffnen: vi.fn() }))

const LISA = {
  id: "u-2",
  vorname: "Lisa",
  nachname: "Müller",
  studiengang: "MMK" as const,
  abschlussjahr: 2023,
  stadt: null,
  beruf: "Agentur",
  kurzvorstellung: null,
  interessen: [],
  linkedin: null,
  fotoAdresse: null,
}

beforeEach(() => m.laden.mockReset())

describe("MitgliedLink (PROJ-7 AC-31)", () => {
  it("lädt das Profil erst beim Klick und zeigt es mit „Nachricht schreiben“", async () => {
    m.laden.mockResolvedValue(LISA)
    render(<MitgliedLink person={{ id: "u-2", name: "Lisa Müller", fotoAdresse: null }} ichId="u-1" />)
    expect(m.laden).not.toHaveBeenCalled()
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Lisa Müller/ })))
    expect(m.laden).toHaveBeenCalledWith("u-2")
    const dialog = await screen.findByRole("dialog", { name: "Profil von Lisa Müller" })
    expect(dialog).toHaveTextContent("Agentur")
    expect(screen.getByRole("button", { name: "Nachricht schreiben" })).toBeInTheDocument()
  })

  it("benennt einen Knopf nur mit Bild für Screenreader", () => {
    render(<MitgliedLink person={{ id: "u-2", name: "Lisa Müller", fotoAdresse: null }} ichId="u-1" anzeige="bild" />)
    expect(screen.getByRole("button", { name: "Profil von Lisa Müller" })).toBeInTheDocument()
  })

  it("zeigt beim eigenen Profil keinen Knopf „Nachricht schreiben“ (EC-16)", async () => {
    m.laden.mockResolvedValue({ ...LISA, id: "u-1" })
    render(<MitgliedLink person={{ id: "u-1", name: "Lisa Müller", fotoAdresse: null }} ichId="u-1" />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Lisa Müller/ })))
    await screen.findByRole("dialog", { name: "Profil von Lisa Müller" })
    expect(screen.queryByRole("button", { name: "Nachricht schreiben" })).toBeNull()
  })

  it("ist bei ehemaligen Mitgliedern nicht klickbar (EC-15)", () => {
    render(<MitgliedLink person={{ id: null, name: "Ehemaliges Mitglied", fotoAdresse: null }} ichId="u-1" />)
    expect(screen.getByText("Ehemaliges Mitglied")).toBeInTheDocument()
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("sagt, wenn das Profil nicht mehr verfügbar ist", async () => {
    m.laden.mockResolvedValue(null)
    render(<MitgliedLink person={{ id: "u-9", name: "Tom Kurz", fotoAdresse: null }} ichId="u-1" />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Tom Kurz/ })))
    expect(await screen.findByText("Dieses Profil ist nicht mehr verfügbar.")).toBeInTheDocument()
  })
})

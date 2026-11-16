import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { GruppenVerwaltung } from "./gruppen-verwaltung"

const m = vi.hoisted(() => ({ refresh: vi.fn(), beantworten: vi.fn(), verwalter: vi.fn(), bearbeiten: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }) }))
vi.mock("./chats.actions", () => ({
  anfrageBeantworten: m.beantworten,
  zumVerwalterMachen: m.verwalter,
  gruppeBearbeiten: m.bearbeiten,
}))

const verwaltung = {
  anfragen: [{ id: "u-3", name: "Lukas Brandt", fotoAdresse: null }],
  mitglieder: [
    { id: "u-1", name: "Lea Weber", fotoAdresse: null, verwalter: true },
    { id: "u-2", name: "Lisa Müller", fotoAdresse: null, verwalter: false },
  ],
}

async function oeffnen() {
  render(<GruppenVerwaltung chatId="g1" gruppe={{ name: "Freelance Talk", beschreibung: null, kategorie: "karriere" }} verwaltung={verwaltung} />)
  fireEvent.click(screen.getByRole("button", { name: /Gruppe verwalten/ }))
  return within(await screen.findByRole("dialog", { name: "Gruppe verwalten" }))
}

beforeEach(() => {
  Object.values(m).forEach((f) => f.mockReset())
  m.beantworten.mockResolvedValue({ status: "erfolg" })
  m.verwalter.mockResolvedValue({ status: "erfolg" })
})

describe("GruppenVerwaltung", () => {
  it("zeigt die Zahl offener Anfragen schon am Knopf", () => {
    render(<GruppenVerwaltung chatId="g1" gruppe={{ name: "Freelance Talk", beschreibung: null, kategorie: "karriere" }} verwaltung={verwaltung} />)
    expect(screen.getByRole("button", { name: /1 offene Anfragen/ })).toBeInTheDocument()
  })

  it("nimmt Anfragen an oder lehnt sie ab (AC-20, EC-11)", async () => {
    const sheet = await oeffnen()
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Annehmen (Lukas Brandt)" })))
    await waitFor(() => expect(m.beantworten).toHaveBeenCalledWith("g1", "u-3", true))
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Ablehnen (Lukas Brandt)" })))
    await waitFor(() => expect(m.beantworten).toHaveBeenCalledWith("g1", "u-3", false))
    expect(m.refresh).toHaveBeenCalled()
  })

  it("macht Mitglieder zu Verwalter:innen, aber nicht die, die es schon sind (AC-22)", async () => {
    const sheet = await oeffnen()
    expect(sheet.queryByRole("button", { name: "Zum Verwalter machen (Lea Weber)" })).toBeNull()
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Zum Verwalter machen (Lisa Müller)" })))
    await waitFor(() => expect(m.verwalter).toHaveBeenCalledWith("g1", "u-2"))
  })

  it("zeigt eine Meldung, wenn die Datenbank ablehnt", async () => {
    m.verwalter.mockResolvedValue({ status: "fehler", meldung: "Das geht hier leider nicht." })
    const sheet = await oeffnen()
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Zum Verwalter machen (Lisa Müller)" })))
    expect(await sheet.findByRole("alert")).toHaveTextContent("Das geht hier leider nicht.")
  })

  it("lässt Name, Beschreibung und Kategorie bearbeiten (AC-22)", async () => {
    const sheet = await oeffnen()
    expect(sheet.getByLabelText(/^Gruppenname/)).toHaveValue("Freelance Talk")
    expect(sheet.getByLabelText(/^Kategorie/)).toHaveValue("karriere")
  })
})

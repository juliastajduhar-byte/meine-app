import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { BeitragFormular } from "./beitrag-formular"

const m = vi.hoisted(() => ({ push: vi.fn(), speichern: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: m.push }) }))
vi.mock("./wissen.actions", () => ({ beitragSpeichern: m.speichern }))

beforeEach(() => Object.values(m).forEach((f) => f.mockReset()))

describe("BeitragFormular", () => {
  it("bietet genau die sechs Themen an (AC-10)", () => {
    render(<BeitragFormular />)
    const optionen = within(screen.getByRole("combobox", { name: /^Thema/ })).getAllByRole("option").slice(1).map((o) => o.textContent)
    expect(optionen).toEqual(["Alumni-Story", "Karriere & Berufseinstieg", "Studium & Praxis", "Tools & Skills", "Selbstständigkeit", "Branche & Trends"])
  })

  it("formatiert mit der Werkzeugleiste und zeigt die Vorschau (AC-12)", async () => {
    render(<BeitragFormular />)
    const text = screen.getByRole("textbox", { name: /^Text/ }) as HTMLTextAreaElement
    fireEvent.change(text, { target: { value: "Wichtig" } })
    text.setSelectionRange(0, 7)
    fireEvent.click(screen.getByRole("button", { name: "Fett" }))
    expect(text).toHaveValue("**Wichtig**")
    fireEvent.click(screen.getByRole("button", { name: "Zwischenüberschrift" }))
    expect(text.value).toMatch(/^## /)
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Vorschau" }), { button: 0 })
    expect(await screen.findByRole("heading", { level: 2 })).toBeInTheDocument()
  })

  it("meldet Fehler vom Server am Feld und behält den Text (AC-5, EC-5)", async () => {
    m.speichern.mockResolvedValue({ status: "fehler", meldung: "Bitte prüf die markierten Felder.", feldFehler: { titel: "Der Titel braucht 5 bis 120 Zeichen." } })
    render(<BeitragFormular />)
    fireEvent.change(screen.getByRole("textbox", { name: /^Text/ }), { target: { value: "Mein langer Text, der bleiben soll." } })
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Veröffentlichen" })))
    expect(await screen.findByText("Der Titel braucht 5 bis 120 Zeichen.")).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: /^Text/ })).toHaveValue("Mein langer Text, der bleiben soll.")
  })

  it("schickt eine feste Client-ID mit, auch beim zweiten Versuch (EC-1)", async () => {
    m.speichern.mockResolvedValue({ status: "fehler", meldung: "Netz weg" })
    render(<BeitragFormular />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Veröffentlichen" })))
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Veröffentlichen" })))
    await waitFor(() => expect(m.speichern).toHaveBeenCalledTimes(2))
    const ids = m.speichern.mock.calls.map((c) => (c[2] as FormData).get("clientId"))
    expect(ids[0]).toBeTruthy()
    expect(ids[0]).toBe(ids[1])
  })

  it("fragt beim Abbrechen nur nach Änderungen nach", async () => {
    render(<BeitragFormular beitrag={{ id: "b-1", titel: "Mein Weg", thema: "karriere", text: "x".repeat(30) }} />)
    fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }))
    expect(m.push).toHaveBeenCalledWith("/wissen/b-1")
    fireEvent.change(screen.getByRole("textbox", { name: /^Titel/ }), { target: { value: "Neuer Titel" } })
    fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }))
    expect(await screen.findByRole("alertdialog", { name: "Änderungen verwerfen?" })).toBeInTheDocument()
  })
})

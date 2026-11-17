import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { ProfilFormular } from "./profil-formular"
import type { Profil } from "./profil.rules"

const m = vi.hoisted(() => ({
  push: vi.fn(),
  profilSpeichern: vi.fn(),
  fotoEntwurfHochladen: vi.fn(),
  fotoEntwurfVerwerfen: vi.fn(),
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: m.push }) }))
vi.mock("./profil.actions", () => ({
  profilSpeichern: m.profilSpeichern,
  fotoEntwurfHochladen: m.fotoEntwurfHochladen,
  fotoEntwurfVerwerfen: m.fotoEntwurfVerwerfen,
}))

const profil: Profil = {
  vorname: "Lea",
  nachname: "Weber",
  studiengang: "MMK",
  anfangsjahr: 2024,
  beruf: null,
  stadt: null,
  kurzvorstellung: null,
  interessen: [],
  linkedin: null,
  fotoPfad: null,
  stadtSichtbar: false,
  berufSichtbar: true,
  linkedinSichtbar: true,
}

beforeEach(() => Object.values(m).forEach((f) => f.mockReset()))

describe("ProfilFormular", () => {
  it("markiert die Pflichtfelder und hat Beispieltexte (AC-2)", () => {
    render(<ProfilFormular profil={null} fotoAdresse={null} initialen="L" />)
    for (const name of ["Vorname", "Nachname", "Jahrgang \\(Studienbeginn\\)"]) {
      expect(screen.getByLabelText(new RegExp(`^${name}`))).toHaveAttribute("aria-required", "true")
    }
    // PROJ-4 AC-22: the year studies began.
    expect(screen.getByLabelText(/^Jahrgang \(Studienbeginn\)/)).toHaveAttribute("placeholder", "z. B. 2024")
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-required", "true")
    expect(screen.getByLabelText(/^Vorname/)).toHaveAttribute("placeholder", "z. B. Lea")
  })

  it("meldet fehlende Pflichtfelder am Feld und speichert nichts (AC-3)", async () => {
    render(<ProfilFormular profil={null} fotoAdresse={null} initialen="L" />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Speichern" })))
    expect(await screen.findByText("Bitte gib deinen Vornamen ein.")).toBeInTheDocument()
    expect(screen.getByText("Bitte wähl deinen Studiengang.")).toBeInTheDocument()
    expect(m.profilSpeichern).not.toHaveBeenCalled()
  })

  it("schickt ein gültiges Profil mit Sichtbarkeit und Interessen an den Server (AC-4, AC-7)", async () => {
    m.profilSpeichern.mockResolvedValue({ status: "leer" })
    render(<ProfilFormular profil={profil} fotoAdresse={null} initialen="LW" />)
    const interessen = screen.getByLabelText(/^Interessen/)
    fireEvent.change(interessen, { target: { value: "Social Media" } })
    fireEvent.keyDown(interessen, { key: "Enter" })
    fireEvent.click(screen.getByRole("switch", { name: "Stadt zeigen" }))
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Speichern" })))
    await waitFor(() => expect(m.profilSpeichern).toHaveBeenCalled())
    const daten = m.profilSpeichern.mock.calls[0]![1] as FormData
    expect(daten.get("vorname")).toBe("Lea")
    expect(daten.getAll("interessen")).toEqual(["Social Media"])
    expect(daten.get("stadtSichtbar")).toBe("on")
  })

  it("zeigt einen Zähler und blockiert über 500 Zeichen (EC-3)", async () => {
    render(<ProfilFormular profil={profil} fotoAdresse={null} initialen="LW" />)
    fireEvent.change(screen.getByLabelText(/^Kurzvorstellung/), { target: { value: "x".repeat(501) } })
    expect(screen.getByText("501 / 500 Zeichen")).toBeInTheDocument()
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Speichern" })))
    expect(await screen.findByText("Bitte kürz deine Kurzvorstellung auf 500 Zeichen.")).toBeInTheDocument()
    expect(m.profilSpeichern).not.toHaveBeenCalled()
  })

  it("weist an der Kurzvorstellung auf sensible Angaben hin (AC-15)", () => {
    render(<ProfilFormular profil={profil} fotoAdresse={null} initialen="LW" />)
    expect(screen.getByLabelText(/^Kurzvorstellung/)).toHaveAccessibleDescription(/keine sensiblen Angaben/)
  })

  it("fragt beim Abbrechen nur nach, wenn etwas geändert wurde (AC-5)", async () => {
    render(<ProfilFormular profil={profil} fotoAdresse={null} initialen="LW" />)
    fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }))
    expect(m.push).toHaveBeenCalledWith("/profil")

    m.push.mockReset()
    fireEvent.change(screen.getByLabelText(/^Vorname/), { target: { value: "Lena" } })
    fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }))
    const dialog = await screen.findByRole("alertdialog")
    expect(m.push).not.toHaveBeenCalled()
    fireEvent.click(within(dialog).getByRole("button", { name: "Verwerfen" }))
    expect(m.push).toHaveBeenCalledWith("/profil")
  })
})

describe("Stadt im Formular (PROJ-4 AC-20, AC-21)", () => {
  it("schlägt deutsche Städte vor und lässt freie Eingabe zu", () => {
    render(<ProfilFormular profil={profil} fotoAdresse={null} initialen="LW" />)
    const feld = screen.getByRole("combobox", { name: /^Stadt/ })
    expect(feld).toHaveAttribute("list", "stadt-vorschlaege")
    const optionen = Array.from(document.querySelectorAll("#stadt-vorschlaege option")).map((o) => o.getAttribute("value"))
    expect(optionen).toContain("Mannheim")
    fireEvent.change(feld, { target: { value: "Hintertupfingen" } })
    expect(feld).toHaveValue("Hintertupfingen")
  })

  it("sagt am Schalter, dass man mit Stadt auf der Landkarte erscheint", () => {
    render(<ProfilFormular profil={profil} fotoAdresse={null} initialen="LW" />)
    const schalter = screen.getByRole("switch", { name: "Stadt zeigen" })
    expect(schalter).toHaveAccessibleDescription("Dann erscheinst du auch auf der Landkarte im Mitgliederverzeichnis.")
    expect(schalter).not.toBeChecked()
  })
})

describe("Foto im Formular", () => {
  const MIT_FOTO = { ...profil, fotoPfad: "u-1/alt.webp" }

  function zeige() {
    render(<ProfilFormular profil={MIT_FOTO} fotoAdresse="https://signiert/alt.webp" initialen="LW" />)
  }

  async function neuesFotoWaehlen() {
    fireEvent.change(document.getElementById("foto")!, { target: { files: [new File(["bild"], "ich.jpg", { type: "image/jpeg" })] } })
    const zuschnitt = await screen.findByRole("dialog", { name: "Ausschnitt wählen" })
    await act(async () => fireEvent.click(within(zuschnitt).getByRole("button", { name: "Übernehmen" })))
  }

  it("weist darauf hin, wer das Foto sieht (AC-15)", () => {
    zeige()
    expect(screen.getByText(/Nur ein Foto von dir selbst.*Sehen nur eingeloggte Mitglieder/)).toBeInTheDocument()
  })

  it("lehnt zu große oder falsche Dateien ab, ohne hochzuladen (EC-6)", () => {
    zeige()
    fireEvent.change(document.getElementById("foto")!, { target: { files: [new File(["x"], "lebenslauf.pdf", { type: "application/pdf" })] } })
    expect(screen.getByRole("alert")).toHaveTextContent("(JPG, PNG oder WebP) bis 5 MB")
    expect(m.fotoEntwurfHochladen).not.toHaveBeenCalled()
  })

  it("lässt erst zuschneiden und übernimmt das Foto erst mit „Speichern“ (AC-12, AC-19)", async () => {
    m.fotoEntwurfHochladen.mockResolvedValue({ status: "erfolg", fotoPfad: "u-1/neu.webp", fotoAdresse: "https://signiert/neu.webp" })
    m.profilSpeichern.mockResolvedValue({ status: "leer" })
    zeige()
    await neuesFotoWaehlen()
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(m.profilSpeichern).not.toHaveBeenCalled()
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Speichern" })))
    await waitFor(() => expect(m.profilSpeichern).toHaveBeenCalled())
    const daten = m.profilSpeichern.mock.calls[0]![1] as FormData
    expect(daten.get("fotoAktion")).toBe("neu")
    expect(daten.get("fotoPfad")).toBe("u-1/neu.webp")
  })

  it("verwirft beim Abbrechen den Entwurf und lässt das bisherige Foto (AC-12)", async () => {
    m.fotoEntwurfHochladen.mockResolvedValue({ status: "erfolg", fotoPfad: "u-1/neu.webp", fotoAdresse: "https://signiert/neu.webp" })
    zeige()
    await neuesFotoWaehlen()
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }))
    const frage = await screen.findByRole("alertdialog")
    fireEvent.click(within(frage).getByRole("button", { name: "Verwerfen" }))
    expect(m.fotoEntwurfVerwerfen).toHaveBeenCalledWith("u-1/neu.webp")
    expect(m.fotoEntwurfVerwerfen).not.toHaveBeenCalledWith("u-1/alt.webp")
    expect(m.push).toHaveBeenCalledWith("/profil")
  })

  it("meldet einen Fehler beim Hochladen und behält das Foto (EC-8)", async () => {
    m.fotoEntwurfHochladen.mockResolvedValue({ status: "fehler", meldung: "Da ist gerade etwas schiefgelaufen." })
    zeige()
    await neuesFotoWaehlen()
    expect(await screen.findByRole("alert")).toHaveTextContent(/schiefgelaufen.*erneut/)
    expect(screen.getByRole("button", { name: "Foto ändern" })).toBeInTheDocument()
  })

  it("schickt beim Entfernen „entfernen“ mit (AC-12)", async () => {
    m.profilSpeichern.mockResolvedValue({ status: "leer" })
    zeige()
    fireEvent.click(screen.getByRole("button", { name: "Foto entfernen" }))
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Speichern" })))
    await waitFor(() => expect(m.profilSpeichern).toHaveBeenCalled())
    expect((m.profilSpeichern.mock.calls[0]![1] as FormData).get("fotoAktion")).toBe("entfernen")
  })

  it("zeigt die Vorschau mit den ungespeicherten Angaben, ohne nicht freigegebene Felder (AC-18)", async () => {
    zeige()
    fireEvent.change(screen.getByLabelText(/^Vorname/), { target: { value: "Lena" } })
    fireEvent.change(screen.getByRole("combobox", { name: /^Stadt/ }), { target: { value: "Heidelberg" } })
    fireEvent.click(screen.getByRole("button", { name: "Vorschau" }))
    const vorschau = await screen.findByRole("dialog", { name: "Vorschau: so sehen dich andere" })
    expect(within(vorschau).getByRole("heading", { name: "Lena Weber" })).toBeInTheDocument()
    expect(vorschau).not.toHaveTextContent("Heidelberg")
  })
})

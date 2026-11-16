import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { FotoFeld } from "./foto-feld"
import { ProfilFormular } from "./profil-formular"
import type { Profil } from "./profil.rules"

const m = vi.hoisted(() => ({
  push: vi.fn(),
  profilSpeichern: vi.fn(),
  fotoHochladen: vi.fn(),
  fotoEntfernen: vi.fn(),
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: m.push }) }))
vi.mock("./profil.actions", () => ({
  profilSpeichern: m.profilSpeichern,
  fotoHochladen: m.fotoHochladen,
  fotoEntfernen: m.fotoEntfernen,
}))

const profil: Profil = {
  vorname: "Lea",
  nachname: "Weber",
  studiengang: "MMK",
  abschlussjahr: 2024,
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
    render(<ProfilFormular profil={null} />)
    for (const name of ["Vorname", "Nachname", "Abschlussjahr"]) {
      expect(screen.getByLabelText(new RegExp(`^${name}`))).toHaveAttribute("aria-required", "true")
    }
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-required", "true")
    expect(screen.getByLabelText(/^Vorname/)).toHaveAttribute("placeholder", "z. B. Lea")
  })

  it("meldet fehlende Pflichtfelder am Feld und speichert nichts (AC-3)", async () => {
    render(<ProfilFormular profil={null} />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Speichern" })))
    expect(await screen.findByText("Bitte gib deinen Vornamen ein.")).toBeInTheDocument()
    expect(screen.getByText("Bitte wähl deinen Studiengang.")).toBeInTheDocument()
    expect(m.profilSpeichern).not.toHaveBeenCalled()
  })

  it("schickt ein gültiges Profil mit Sichtbarkeit und Interessen an den Server (AC-4, AC-7)", async () => {
    m.profilSpeichern.mockResolvedValue({ status: "leer" })
    render(<ProfilFormular profil={profil} />)
    const interessen = screen.getByLabelText(/^Interessen/)
    fireEvent.change(interessen, { target: { value: "Social Media" } })
    fireEvent.keyDown(interessen, { key: "Enter" })
    fireEvent.click(screen.getByLabelText("Stadt für Mitglieder sichtbar"))
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Speichern" })))
    await waitFor(() => expect(m.profilSpeichern).toHaveBeenCalled())
    const daten = m.profilSpeichern.mock.calls[0]![1] as FormData
    expect(daten.get("vorname")).toBe("Lea")
    expect(daten.getAll("interessen")).toEqual(["Social Media"])
    expect(daten.get("stadtSichtbar")).toBe("on")
  })

  it("zeigt einen Zähler und blockiert über 500 Zeichen (EC-3)", async () => {
    render(<ProfilFormular profil={profil} />)
    fireEvent.change(screen.getByLabelText(/^Kurzvorstellung/), { target: { value: "x".repeat(501) } })
    expect(screen.getByText("501 / 500 Zeichen")).toBeInTheDocument()
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Speichern" })))
    expect(await screen.findByText("Bitte kürz deine Kurzvorstellung auf 500 Zeichen.")).toBeInTheDocument()
    expect(m.profilSpeichern).not.toHaveBeenCalled()
  })

  it("weist an der Kurzvorstellung auf sensible Angaben hin (AC-15)", () => {
    render(<ProfilFormular profil={profil} />)
    expect(screen.getByLabelText(/^Kurzvorstellung/)).toHaveAccessibleDescription(/keine sensiblen Angaben/)
  })

  it("fragt beim Abbrechen nur nach, wenn etwas geändert wurde (AC-5)", async () => {
    render(<ProfilFormular profil={profil} />)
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

describe("FotoFeld", () => {
  function waehle(datei: File) {
    fireEvent.change(document.getElementById("foto")!, { target: { files: [datei] } })
  }

  it("weist darauf hin, wer das Foto sieht (AC-15)", () => {
    render(<FotoFeld fotoAdresse={null} initialen="LW" />)
    expect(screen.getByText(/Nur ein Foto von dir selbst.*Sehen nur eingeloggte Mitglieder/)).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Foto entfernen" })).toBeNull()
  })

  it("lehnt zu große oder falsche Dateien ab, ohne hochzuladen (EC-6)", () => {
    render(<FotoFeld fotoAdresse={null} initialen="LW" />)
    waehle(new File(["x"], "lebenslauf.pdf", { type: "application/pdf" }))
    expect(screen.getByRole("alert")).toHaveTextContent("(JPG, PNG oder WebP) bis 5 MB")
    expect(m.fotoHochladen).not.toHaveBeenCalled()
  })

  it("lädt ein Bild hoch und zeigt bei einem Fehler eine Meldung mit „erneut versuchen“ (AC-11, EC-8)", async () => {
    m.fotoHochladen.mockResolvedValue({ status: "fehler", meldung: "Da ist gerade etwas schiefgelaufen." })
    render(<FotoFeld fotoAdresse={null} initialen="LW" />)
    await act(async () => waehle(new File(["bild"], "ich.jpg", { type: "image/jpeg" })))
    await waitFor(() => expect(m.fotoHochladen).toHaveBeenCalled())
    expect(await screen.findByRole("alert")).toHaveTextContent(/schiefgelaufen.*erneut/)
    expect(screen.getByRole("button", { name: "Foto wählen" })).toBeInTheDocument()
  })

  it("entfernt ein vorhandenes Foto (AC-12)", async () => {
    m.fotoEntfernen.mockResolvedValue({ status: "erfolg", meldung: "Dein Foto ist entfernt.", fotoAdresse: null })
    render(<FotoFeld fotoAdresse="https://signiert/foto.webp" initialen="LW" />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Foto entfernen" })))
    expect(await screen.findByText("Dein Foto ist entfernt.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Foto wählen" })).toBeInTheDocument()
  })
})

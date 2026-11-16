import { fotoEntfernen, fotoHochladen, profilSpeichern, type ProfilZustand } from "./profil.actions"

const { KeinBild } = vi.hoisted(() => ({ KeinBild: class KeinBild extends Error {} }))

const m = vi.hoisted(() => ({
  nutzer: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  aufbereiten: vi.fn(),
  eigenesProfil: vi.fn(),
  revalidatePath: vi.fn(),
}))

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ revalidatePath: m.revalidatePath }))
vi.mock("next/navigation", () => ({
  redirect: (ziel: string) => {
    throw new Error(`REDIRECT:${ziel}`)
  },
}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: m.nutzer }))
vi.mock("@/lib/bild", () => ({ KeinBild, profilbildAufbereiten: m.aufbereiten }))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => ({
      update: (werte: unknown) => {
        m.update(werte)
        return { eq: async (...args: unknown[]) => m.eq(...args) }
      },
    }),
    storage: { from: () => ({ upload: m.upload, remove: m.remove }) },
  }),
}))
vi.mock("./profil.data", async (original) => ({
  ...(await original<typeof import("./profil.data")>()),
  eigenesProfil: m.eigenesProfil,
  fotoAdresse: async (pfad: string | null) => (pfad ? `https://signiert/${pfad}` : null),
}))

const leer: ProfilZustand = { status: "leer" }
const lea = { id: "u-1", email: "lea@web.de" }

function formular(werte: Record<string, string | string[]>) {
  const fd = new FormData()
  for (const [name, wert] of Object.entries(werte)) {
    for (const w of Array.isArray(wert) ? wert : [wert]) fd.append(name, w)
  }
  return fd
}

const gueltig = {
  vorname: "Lea",
  nachname: "Weber",
  studiengang: "MMK",
  abschlussjahr: "2024",
  stadt: "Mannheim",
  interessen: ["UX", " ux "],
  berufSichtbar: "on",
}

describe("profilSpeichern", () => {
  beforeEach(() => {
    Object.values(m).forEach((f) => f.mockReset())
    m.nutzer.mockResolvedValue(lea)
    m.eq.mockResolvedValue({ error: null })
  })

  it("schickt Ausgeloggte zur Anmeldung", async () => {
    m.nutzer.mockResolvedValue(null)
    await expect(profilSpeichern(leer, formular(gueltig))).rejects.toThrow("REDIRECT:/anmelden")
    expect(m.update).not.toHaveBeenCalled()
  })

  it("speichert nichts und meldet Fehler am Feld, wenn Pflichtfelder fehlen (AC-3)", async () => {
    const z = await profilSpeichern(leer, formular({ ...gueltig, vorname: "", abschlussjahr: "20" }))
    expect(z.status).toBe("fehler")
    expect(Object.keys(z.feldFehler ?? {})).toEqual(["vorname", "abschlussjahr"])
    expect(m.update).not.toHaveBeenCalled()
  })

  it("schreibt nur die eigene Zeile, bereinigt und leitet mit Bestätigung weiter (AC-4, AC-8)", async () => {
    await expect(profilSpeichern(leer, formular(gueltig))).rejects.toThrow("REDIRECT:/profil?hinweis=profil-gespeichert")
    expect(m.eq).toHaveBeenCalledWith("id", "u-1")
    expect(m.update).toHaveBeenCalledWith(
      expect.objectContaining({
        vorname: "Lea",
        abschlussjahr: 2024,
        interessen: ["UX"],
        stadt_sichtbar: false,
        beruf_sichtbar: true,
        linkedin_sichtbar: false,
      })
    )
    expect(m.update.mock.calls[0]![0]).not.toHaveProperty("id")
  })

  it("meldet einen technischen Fehler verständlich (EC-2)", async () => {
    m.eq.mockResolvedValue({ error: { message: "kaputt" } })
    vi.spyOn(console, "error").mockImplementation(() => {})
    const z = await profilSpeichern(leer, formular(gueltig))
    expect(z).toMatchObject({ status: "fehler", meldung: expect.stringContaining("schiefgelaufen") })
  })
})

describe("fotoHochladen", () => {
  beforeEach(() => {
    Object.values(m).forEach((f) => f.mockReset())
    m.nutzer.mockResolvedValue(lea)
    m.eq.mockResolvedValue({ error: null })
    m.upload.mockResolvedValue({ error: null })
    m.remove.mockResolvedValue({ error: null })
    m.aufbereiten.mockResolvedValue(Buffer.from("webp"))
    m.eigenesProfil.mockResolvedValue({ fotoPfad: "u-1/alt.webp" })
  })

  function mitFoto(typ = "image/jpeg", inhalt: BlobPart = "bild") {
    const fd = new FormData()
    fd.append("foto", new Blob([inhalt], { type: typ }), "foto.jpg")
    return fd
  }

  it("lehnt falsche Dateien ab und lädt nichts hoch (EC-6)", async () => {
    expect(await fotoHochladen(leer, mitFoto("application/pdf"))).toMatchObject({ status: "fehler", meldung: expect.stringContaining("5 MB") })
    m.aufbereiten.mockRejectedValue(new KeinBild("kein Bild"))
    expect(await fotoHochladen(leer, mitFoto())).toMatchObject({ status: "fehler" })
    expect(m.upload).not.toHaveBeenCalled()
  })

  it("lädt das aufbereitete Bild in den eigenen Ordner, setzt es und löscht das alte (AC-11, AC-12, AC-14)", async () => {
    const z = await fotoHochladen(leer, mitFoto())
    const [pfad, inhalt, optionen] = m.upload.mock.calls[0]!
    expect(pfad).toMatch(/^u-1\/[0-9a-f-]+\.webp$/)
    expect(inhalt).toEqual(Buffer.from("webp"))
    expect(optionen).toMatchObject({ contentType: "image/webp" })
    expect(m.update).toHaveBeenCalledWith({ foto_pfad: pfad })
    expect(m.remove).toHaveBeenCalledWith(["u-1/alt.webp"])
    expect(z).toMatchObject({ status: "erfolg", fotoAdresse: `https://signiert/${pfad}` })
  })

  it("behält das alte Foto, wenn das Speichern scheitert (EC-8)", async () => {
    m.eq.mockResolvedValue({ error: { message: "kaputt" } })
    vi.spyOn(console, "error").mockImplementation(() => {})
    const z = await fotoHochladen(leer, mitFoto())
    expect(z.status).toBe("fehler")
    expect(m.remove).not.toHaveBeenCalledWith(["u-1/alt.webp"])
    expect(m.remove).toHaveBeenCalledWith([m.upload.mock.calls[0]![0]])
  })
})

describe("fotoEntfernen", () => {
  it("leert das Foto im Profil und löscht die Datei (AC-12)", async () => {
    Object.values(m).forEach((f) => f.mockReset())
    m.nutzer.mockResolvedValue(lea)
    m.eq.mockResolvedValue({ error: null })
    m.eigenesProfil.mockResolvedValue({ fotoPfad: "u-1/alt.webp" })
    expect(await fotoEntfernen()).toMatchObject({ status: "erfolg", fotoAdresse: null })
    expect(m.update).toHaveBeenCalledWith({ foto_pfad: null })
    expect(m.remove).toHaveBeenCalledWith(["u-1/alt.webp"])
  })
})

import { alleMitglieder } from "./mitglieder.data"

const m = vi.hoisted(() => ({ nutzer: vi.fn(), von: vi.fn(), antwort: { data: [] as unknown[], error: null as null | { message: string } } }))

vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: m.nutzer }))
vi.mock("@/lib/supabase/profilfoto", () => ({
  fotosSignieren: async (pfade: (string | null)[]) => new Map(pfade.filter(Boolean).map((p) => [p, `https://signiert/${p}`])),
}))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: (tabelle: string) => {
      m.von(tabelle)
      const kette = { select: () => kette, order: () => kette, then: (fertig: (w: unknown) => unknown) => Promise.resolve(m.antwort).then(fertig) }
      return kette
    },
  }),
}))

describe("alleMitglieder", () => {
  it("liest nur aus der Sicht für Mitglieder und signiert die Fotos (AC-1, AC-8)", async () => {
    m.nutzer.mockResolvedValue({ id: "u-1", email: "lea@web.de" })
    m.antwort = {
      data: [{ id: "u-2", vorname: "Lisa", nachname: "Müller", studiengang: "MMK", abschlussjahr: 2023, stadt: null, beruf: null, kurzvorstellung: null, interessen: null, linkedin: null, foto_pfad: "u-2/a.webp" }],
      error: null,
    }
    const { mitglieder, ichId } = await alleMitglieder()
    expect(m.von).toHaveBeenCalledWith("profile_fuer_mitglieder")
    expect(m.von).not.toHaveBeenCalledWith("profiles")
    expect(ichId).toBe("u-1")
    expect(mitglieder[0]).toMatchObject({ vorname: "Lisa", interessen: [], fotoAdresse: "https://signiert/u-2/a.webp" })
    expect(mitglieder[0]).not.toHaveProperty("foto_pfad")
  })

  it("liefert ohne Anmeldung nichts (AC-10)", async () => {
    m.nutzer.mockResolvedValue(null)
    m.von.mockReset()
    expect(await alleMitglieder()).toEqual({ mitglieder: [], ichId: null })
    expect(m.von).not.toHaveBeenCalled()
  })
})

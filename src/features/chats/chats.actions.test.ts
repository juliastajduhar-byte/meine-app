import {
  anfrageBeantworten,
  einzelchatOeffnen,
  gruppeBeitreten,
  gruppeErstellen,
  nachrichtSenden,
  personMelden,
  type ChatZustand,
} from "./chats.actions"

const m = vi.hoisted(() => ({ nutzer: vi.fn(), rpc: vi.fn(), mail: vi.fn(), profile: vi.fn() }))

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("next/navigation", () => ({
  redirect: (ziel: string) => {
    throw new Error(`REDIRECT:${ziel}`)
  },
}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: m.nutzer }))
vi.mock("@/lib/mail", () => ({ mailSenden: m.mail }))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    rpc: m.rpc,
    from: () => ({ select: () => ({ in: m.profile }) }),
  }),
}))

const leer: ChatZustand = { status: "leer" }
const CHAT = "0b3c7a8e-1111-4222-8333-944455556666"
const LISA = "1b3c7a8e-1111-4222-8333-944455556666"
const CLIENT = "2b3c7a8e-1111-4222-8333-944455556666"

function formular(werte: Record<string, string>) {
  const fd = new FormData()
  for (const [k, v] of Object.entries(werte)) fd.append(k, v)
  return fd
}

beforeEach(() => {
  Object.values(m).forEach((f) => f.mockReset())
  m.nutzer.mockResolvedValue({ id: "u-1", email: "lea@web.de" })
  m.mail.mockResolvedValue("nur_protokolliert")
})

describe("nachrichtSenden", () => {
  it("schickt Ausgeloggte zur Anmeldung", async () => {
    m.nutzer.mockResolvedValue(null)
    await expect(nachrichtSenden({ chatId: CHAT, text: "Hi", clientId: CLIENT })).rejects.toThrow("REDIRECT:/anmelden")
  })

  it("sendet nichts Leeres oder zu Langes (AC-9)", async () => {
    expect(await nachrichtSenden({ chatId: CHAT, text: "  ", clientId: CLIENT })).toEqual({ status: "fehler", meldung: "Schreib erst etwas, bevor du sendest." })
    expect((await nachrichtSenden({ chatId: CHAT, text: "x".repeat(2001), clientId: CLIENT })).status).toBe("fehler")
    expect(m.rpc).not.toHaveBeenCalled()
  })

  it("schickt Text und Client-ID an die Datenbank und gibt die Nachricht zurück (AC-3, EC-2)", async () => {
    const nachricht = { id: 1, chat_id: CHAT, absender_id: "u-1", text: "Hallo", client_id: CLIENT, erstellt_am: "2026-11-16T10:00:00Z" }
    m.rpc.mockResolvedValue({ data: [nachricht], error: null })
    expect(await nachrichtSenden({ chatId: CHAT, text: " Hallo ", clientId: CLIENT })).toEqual({ status: "gesendet", nachricht })
    expect(m.rpc).toHaveBeenCalledWith("nachricht_senden", { p_chat: CHAT, p_text: "Hallo", p_client_id: CLIENT })
  })

  it("meldet verständlich, wenn man nicht im Chat ist (AC-8) oder das Netz weg ist (EC-1)", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "nicht_erlaubt", code: "42501" } })
    expect(await nachrichtSenden({ chatId: CHAT, text: "Hi", clientId: CLIENT })).toEqual({ status: "fehler", meldung: "Das geht hier leider nicht." })
    m.rpc.mockRejectedValue(new Error("netz weg"))
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect((await nachrichtSenden({ chatId: CHAT, text: "Hi", clientId: CLIENT })).status).toBe("fehler")
  })
})

describe("Einzelchat und Gruppen", () => {
  it("öffnet den Einzelchat mit einem Mitglied (AC-5)", async () => {
    m.rpc.mockResolvedValue({ data: CHAT, error: null })
    await expect(einzelchatOeffnen(LISA)).rejects.toThrow(`REDIRECT:/dashboard/chats/${CHAT}`)
    expect(m.rpc).toHaveBeenCalledWith("einzelchat_oeffnen", { p_mit: LISA })
  })

  it("verlangt ein vollständiges Profil", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "profil_unvollstaendig" } })
    expect((await einzelchatOeffnen(LISA)).meldung).toMatch(/Leg zuerst dein Profil an/)
  })

  it("prüft die Gruppe und öffnet sie nach dem Erstellen (AC-16)", async () => {
    const falsch = await gruppeErstellen(leer, formular({ name: "ab", beschreibung: "", kategorie: "", sichtbarkeit: "offen" }))
    expect(Object.keys(falsch.feldFehler ?? {})).toEqual(["name", "kategorie"])
    m.rpc.mockResolvedValue({ data: CHAT, error: null })
    await expect(gruppeErstellen(leer, formular({ name: "Freelance Talk", beschreibung: "", kategorie: "karriere", sichtbarkeit: "privat" }))).rejects.toThrow(
      `REDIRECT:/dashboard/gruppenchats/${CHAT}`
    )
    expect(m.rpc).toHaveBeenCalledWith("gruppe_erstellen", { p_name: "Freelance Talk", p_beschreibung: "", p_kategorie: "karriere", p_sichtbarkeit: "privat" })
  })

  it("meldet einen schon vergebenen Namen am Feld (EC-9)", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { code: "23505", message: "duplicate key" } })
    const z = await gruppeErstellen(leer, formular({ name: "Freelance Talk", beschreibung: "", kategorie: "karriere", sichtbarkeit: "offen" }))
    expect(z.feldFehler).toEqual({ name: "Diesen Namen gibt es schon." })
  })

  it("lässt in offene Gruppen sofort hinein und fragt bei privaten an (AC-19, AC-20)", async () => {
    m.rpc.mockResolvedValue({ data: "dabei", error: null })
    await expect(gruppeBeitreten(CHAT)).rejects.toThrow(`REDIRECT:/dashboard/gruppenchats/${CHAT}`)
    m.rpc.mockResolvedValue({ data: "angefragt", error: null })
    expect(await gruppeBeitreten(CHAT)).toMatchObject({ status: "erfolg", meldung: expect.stringContaining("Anfrage") })
  })

  it("leitet Anfragen an die Datenbank weiter, die Verwalter prüft (AC-20)", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "nicht_erlaubt" } })
    expect(await anfrageBeantworten(CHAT, LISA, true)).toEqual({ status: "fehler", meldung: "Das geht hier leider nicht." })
    expect(m.rpc).toHaveBeenCalledWith("anfrage_beantworten", { p_chat: CHAT, p_profil: LISA, p_annehmen: true })
  })
})

describe("personMelden", () => {
  it("speichert die Meldung und mailt sie an die Moderation (AC-23)", async () => {
    vi.stubEnv("MODERATION_EMAIL", "mod@example.org")
    m.rpc.mockResolvedValue({ data: "m-1", error: null })
    m.profile.mockResolvedValue({ data: [{ id: LISA, vorname: "Lisa", nachname: "Müller" }, { id: "u-1", vorname: "Lea", nachname: "Weber" }] })
    const z = await personMelden(leer, formular({ chatId: CHAT, gemeldetId: LISA, grund: "Schickt mir dauernd Werbung." }))
    expect(z).toEqual({ status: "erfolg", meldung: "Danke, wir schauen uns das an." })
    expect(m.rpc).toHaveBeenCalledWith("person_melden", { p_chat: CHAT, p_gemeldet: LISA, p_grund: "Schickt mir dauernd Werbung." })
    const mail = m.mail.mock.calls[0]![0]
    expect(mail.an).toBe("mod@example.org")
    expect(mail.betreff).not.toMatch(/Lea|Lisa/)
    expect(mail.text).toContain("Gemeldet: Lisa Müller")
    expect(mail.text).toContain("Schickt mir dauernd Werbung.")
    vi.unstubAllEnvs()
  })

  it("bestätigt auch, wenn die Mail scheitert – die Meldung ist gespeichert", async () => {
    m.rpc.mockResolvedValue({ data: "m-1", error: null })
    m.profile.mockResolvedValue({ data: [] })
    m.mail.mockRejectedValue(new Error("Brevo weg"))
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect((await personMelden(leer, formular({ chatId: CHAT, gemeldetId: LISA, grund: "Schickt mir dauernd Werbung." }))).status).toBe("erfolg")
  })

  it("verlangt einen Grund", async () => {
    expect((await personMelden(leer, formular({ chatId: CHAT, gemeldetId: LISA, grund: "doof" }))).feldFehler).toHaveProperty("grund")
    expect(m.rpc).not.toHaveBeenCalled()
  })
})

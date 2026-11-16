import { chatKennzahlen, chatMitNachrichten, meineChats, mitgliederSuchen } from "./chats.data"

const m = vi.hoisted(() => ({
  nutzer: vi.fn(),
  rpc: vi.fn(),
  tabellen: {} as Record<string, unknown>,
  or: vi.fn(),
  fotos: vi.fn(),
}))

vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: m.nutzer }))
vi.mock("@/lib/supabase/profilfoto", () => ({ fotosSignieren: m.fotos }))

// A chainable stand-in for the query builder: every call returns itself, awaiting it yields the table's answer.
function abfrage(tabelle: string) {
  const antwort = () => m.tabellen[tabelle] ?? { data: [], error: null }
  const kette: Record<string, unknown> = {}
  for (const name of ["select", "eq", "in", "order", "limit", "lt", "neq"]) kette[name] = () => kette
  kette.or = (...args: unknown[]) => {
    m.or(...args)
    return kette
  }
  kette.maybeSingle = async () => antwort()
  kette.then = (fertig: (wert: unknown) => unknown) => Promise.resolve(antwort()).then(fertig)
  return kette
}
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc: m.rpc, from: abfrage }) }))

beforeEach(() => {
  m.nutzer.mockReset().mockResolvedValue({ id: "u-1", email: "lea@web.de" })
  m.rpc.mockReset()
  m.or.mockReset()
  m.fotos.mockReset().mockImplementation(async (pfade: (string | null)[]) => new Map(pfade.filter(Boolean).map((p) => [p, `https://signiert/${p}`])))
  m.tabellen = {}
})

describe("meineChats", () => {
  it("liefert die Liste mit Namen, signierten Fotos und eigener letzter Nachricht (AC-1, AC-12)", async () => {
    m.rpc.mockResolvedValue({
      data: [
        { id: "c1", art: "einzel", name: "Lisa Müller", partner_id: "u-2", foto_pfad: "u-2/a.webp", letzte_nachricht: "Hi", letzte_nachricht_am: "2026-11-16T10:00:00Z", letzter_absender: "u-1", ungelesen: false, stumm: false },
        { id: "c2", art: "einzel", name: null, partner_id: null, foto_pfad: null, letzte_nachricht: "Tschüss", letzte_nachricht_am: null, letzter_absender: null, ungelesen: true, stumm: false },
      ],
      error: null,
    })
    const liste = await meineChats()
    expect(m.rpc).toHaveBeenCalledWith("meine_chats")
    expect(liste[0]).toMatchObject({ name: "Lisa Müller", fotoAdresse: "https://signiert/u-2/a.webp", vonMir: true })
    expect(liste[1]).toMatchObject({ name: "Ehemaliges Mitglied", vonMir: false, ungelesen: true })
  })
})

describe("chatMitNachrichten", () => {
  it("liefert nichts für Chats, die die Zugriffsregel verbirgt (AC-8)", async () => {
    m.tabellen.chats = { data: null, error: null }
    expect(await chatMitNachrichten("fremd")).toBeNull()
  })

  it("liefert die neuesten 50 in Lesereihenfolge und merkt, ob es ältere gibt (AC-2)", async () => {
    m.tabellen.chats = { data: { id: "c1", art: "einzel", name: null, kategorie: null, beschreibung: null }, error: null }
    m.tabellen.chat_teilnahmen = { data: [{ profil_id: "u-1", rolle: "mitglied", status: "dabei", stumm: true }, { profil_id: "u-2", rolle: "mitglied", status: "dabei", stumm: false }] }
    m.tabellen.profile_fuer_mitglieder = { data: [{ id: "u-2", vorname: "Lisa", nachname: "Müller", foto_pfad: null }] }
    m.tabellen.nachrichten = { data: Array.from({ length: 51 }, (_, i) => ({ id: 100 - i, text: `n${100 - i}` })), error: null }
    const chat = await chatMitNachrichten("c1")
    expect(chat).toMatchObject({ name: "Lisa Müller", partner: { id: "u-2" }, stumm: true, weitereAeltere: true })
    expect(chat!.nachrichten).toHaveLength(50)
    expect(chat!.nachrichten[0]!.id).toBe(51)
    expect(chat!.nachrichten.at(-1)!.id).toBe(100)
  })
})

describe("mitgliederSuchen", () => {
  it("sucht ab zwei Zeichen und lässt nur harmlose Zeichen in den Filter (AC-15)", async () => {
    expect(await mitgliederSuchen("l")).toEqual([])
    m.tabellen.profile_fuer_mitglieder = { data: [{ id: "u-2", vorname: "Lisa", nachname: "Müller", foto_pfad: null }] }
    const treffer = await mitgliederSuchen("Li,sa)")
    expect(m.or).toHaveBeenCalledWith("vorname.ilike.%Lisa%,nachname.ilike.%Lisa%")
    expect(treffer).toEqual([{ id: "u-2", name: "Lisa Müller", fotoAdresse: null }])
  })
})

describe("chatKennzahlen", () => {
  it("zählt aktive Chats der letzten 30 Tage, eigene Gruppen und Mitglieder (PROJ-5 AC-10)", async () => {
    const jetzt = new Date().toISOString()
    m.rpc.mockResolvedValue({
      data: [
        { id: "a", art: "einzel", letzte_nachricht_am: jetzt },
        { id: "b", art: "gruppe", letzte_nachricht_am: "2020-01-01T00:00:00Z" },
        { id: "c", art: "gruppe", letzte_nachricht_am: null },
      ],
      error: null,
    })
    m.tabellen.profile_fuer_mitglieder = { count: 248 }
    expect(await chatKennzahlen()).toEqual({ aktiveChats: 1, gruppenchats: 2, mitglieder: 248 })
  })
})

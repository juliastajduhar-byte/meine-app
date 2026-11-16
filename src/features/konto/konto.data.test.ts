import { kontoLoeschen } from "./konto.data"

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  maybeSingle: vi.fn(),
  eq: vi.fn(),
  deleteUser: vi.fn(),
}))

vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: mocks.getUser },
    from: () => ({ select: () => ({ eq: (...args: unknown[]) => { mocks.eq(...args); return { maybeSingle: mocks.maybeSingle } } }) }),
  }),
}))
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ auth: { admin: { deleteUser: mocks.deleteUser } } }),
}))

const nutzer = {
  id: "u-1",
  email: "lea@web.de",
  created_at: "2026-11-13T10:00:00Z",
  email_confirmed_at: "2026-11-13T10:05:00Z",
  last_sign_in_at: "2026-11-13T11:00:00Z",
}

describe("konto.data", () => {
  beforeEach(() => Object.values(mocks).forEach((m) => m.mockReset()))

  it("löscht genau das übergebene Konto (AC-13)", async () => {
    mocks.deleteUser.mockResolvedValue({ error: null })
    await kontoLoeschen("u-1")
    expect(mocks.deleteUser).toHaveBeenCalledWith("u-1")
  })

  it("wirft, wenn das Löschen scheitert", async () => {
    mocks.deleteUser.mockResolvedValue({ error: { message: "nope" } })
    await expect(kontoLoeschen("u-1")).rejects.toThrow("Konto nicht löschbar")
  })
})

import { datenExport } from "@/features/konto/konto.data"

// Download of the member's own data as JSON (AC-14). Only for the logged-in member.
export async function GET() {
  const daten = await datenExport()
  if (!daten) return new Response("Bitte melde dich an.", { status: 401 })
  return new Response(JSON.stringify(daten, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="digital-connect-meine-daten.json"',
      "Cache-Control": "no-store",
    },
  })
}

import { angemeldeterNutzer } from "@/lib/supabase/nutzer"
import { KopfzeileAusgeloggt, KopfzeileEingeloggt } from "./kopfzeile"

// Reads the login state on the server before the page is sent, so the header never jumps
// between logged out and logged in while loading (EC-1).
export async function SiteHeader() {
  const nutzer = await angemeldeterNutzer()
  return nutzer ? <KopfzeileEingeloggt email={nutzer.email} /> : <KopfzeileAusgeloggt />
}

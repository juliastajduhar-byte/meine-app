// Prepares a profile photo on the server (PROJ-4 AC-11, AC-14): checks that it really is an image,
// turns it upright, crops it square, re-encodes it as WebP and drops all metadata (GPS, camera).
import 'server-only'
import sharp from 'sharp'

export const PROFILBILD_GROESSE = 512
const ERLAUBTE_FORMATE = new Set(['jpeg', 'png', 'webp'])

export class KeinBild extends Error {}

export async function profilbildAufbereiten(eingabe: ArrayBuffer): Promise<Buffer> {
  let format: string | undefined
  try {
    // The format is read from the content, not from the file name or the browser's claim.
    format = (await sharp(Buffer.from(eingabe)).metadata()).format
  } catch {
    throw new KeinBild('Die Datei ist kein lesbares Bild.')
  }
  if (!format || !ERLAUBTE_FORMATE.has(format)) throw new KeinBild(`Format ${format ?? 'unbekannt'} ist nicht erlaubt.`)

  // sharp writes no metadata unless asked to (no withMetadata()), so EXIF and GPS are gone.
  return sharp(Buffer.from(eingabe), { failOn: 'error' })
    .rotate()
    .resize(PROFILBILD_GROESSE, PROFILBILD_GROESSE, { fit: 'cover', position: 'attention' })
    .webp({ quality: 82 })
    .toBuffer()
}

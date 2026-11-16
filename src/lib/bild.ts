// Prepares a profile photo on the server (PROJ-4 AC-11, AC-14): checks that it really is an image,
// turns it upright, crops it square, re-encodes it as WebP and drops all metadata (GPS, camera).
import 'server-only'
import sharp from 'sharp'

export const PROFILBILD_GROESSE = 512
const ERLAUBTE_FORMATE = new Set(['jpeg', 'png', 'webp'])

export class KeinBild extends Error {}

/** The square the member chose (PROJ-4 AC-19), in pixels of the upright original. */
export type Ausschnitt = { x: number; y: number; breite: number; hoehe: number }

export async function profilbildAufbereiten(eingabe: ArrayBuffer, ausschnitt?: Ausschnitt): Promise<Buffer> {
  let format: string | undefined
  try {
    // The format is read from the content, not from the file name or the browser's claim.
    format = (await sharp(Buffer.from(eingabe)).metadata()).format
  } catch {
    throw new KeinBild('Die Datei ist kein lesbares Bild.')
  }
  if (!format || !ERLAUBTE_FORMATE.has(format)) throw new KeinBild(`Format ${format ?? 'unbekannt'} ist nicht erlaubt.`)

  // Upright first: the browser shows the photo turned by its EXIF orientation, so the cut-out refers to that.
  const { data: aufrecht, info } = await sharp(Buffer.from(eingabe), { failOn: 'error' }).rotate().toBuffer({ resolveWithObject: true })
  let bild = sharp(aufrecht)
  if (ausschnitt) {
    const left = Math.min(Math.max(0, Math.round(ausschnitt.x)), info.width - 1)
    const top = Math.min(Math.max(0, Math.round(ausschnitt.y)), info.height - 1)
    const width = Math.max(1, Math.min(Math.round(ausschnitt.breite), info.width - left))
    const height = Math.max(1, Math.min(Math.round(ausschnitt.hoehe), info.height - top))
    bild = bild.extract({ left, top, width, height })
  }
  // sharp writes no metadata unless asked to (no withMetadata()), so EXIF and GPS are gone.
  return bild
    .resize(PROFILBILD_GROESSE, PROFILBILD_GROESSE, { fit: 'cover', position: ausschnitt ? 'centre' : 'attention' })
    .webp({ quality: 82 })
    .toBuffer()
}

export const BEITRAGSBILD_BREITE = 1600

/**
 * An image for a post (PROJ-9 AC-14, AC-16): the same checks as the profile photo, upright, at most
 * 1600 px wide (never enlarged), WebP without metadata.
 */
export async function beitragsbildAufbereiten(eingabe: ArrayBuffer): Promise<Buffer> {
  let format: string | undefined
  try {
    format = (await sharp(Buffer.from(eingabe)).metadata()).format
  } catch {
    throw new KeinBild('Die Datei ist kein lesbares Bild.')
  }
  if (!format || !ERLAUBTE_FORMATE.has(format)) throw new KeinBild(`Format ${format ?? 'unbekannt'} ist nicht erlaubt.`)
  return sharp(Buffer.from(eingabe), { failOn: 'error' })
    .rotate()
    .resize({ width: BEITRAGSBILD_BREITE, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer()
}

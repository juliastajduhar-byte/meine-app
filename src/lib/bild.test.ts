// @vitest-environment node
import sharp from 'sharp'
import { KeinBild, PROFILBILD_GROESSE, profilbildAufbereiten } from './bild'

vi.mock('server-only', () => ({}))

async function fotoMitGps(): Promise<ArrayBuffer> {
  const puffer = await sharp({ create: { width: 800, height: 600, channels: 3, background: '#e2001a' } })
    .jpeg()
    .withExif({ IFD0: { Make: 'Testkamera' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '49/1 29/1 0/1' } })
    .toBuffer()
  return puffer.buffer.slice(puffer.byteOffset, puffer.byteOffset + puffer.byteLength) as ArrayBuffer
}

describe('profilbildAufbereiten', () => {
  it('macht ein quadratisches WebP ohne GPS- und Kameradaten (AC-11, AC-14)', async () => {
    const eingabe = await fotoMitGps()
    expect((await sharp(Buffer.from(eingabe)).metadata()).exif).toBeDefined()

    const ergebnis = await sharp(await profilbildAufbereiten(eingabe)).metadata()
    expect(ergebnis.format).toBe('webp')
    expect([ergebnis.width, ergebnis.height]).toEqual([PROFILBILD_GROESSE, PROFILBILD_GROESSE])
    expect(ergebnis.exif).toBeUndefined()
    expect(ergebnis.xmp).toBeUndefined()
  })

  it('schneidet den gewählten Ausschnitt aus (AC-19)', async () => {
    // Left half red, right half black: a cut-out from the right half must come out black.
    const zweiFarben = await sharp({ create: { width: 800, height: 400, channels: 3, background: '#e2001a' } })
      .composite([{ input: { create: { width: 400, height: 400, channels: 3, background: '#000' } }, left: 400, top: 0 }])
      .png()
      .toBuffer()
    const eingabe = zweiFarben.buffer.slice(zweiFarben.byteOffset, zweiFarben.byteOffset + zweiFarben.byteLength) as ArrayBuffer
    const ergebnis = await profilbildAufbereiten(eingabe, { x: 450, y: 50, breite: 300, hoehe: 300 })
    const { dominant } = await sharp(ergebnis).stats()
    expect(dominant.r).toBeLessThan(40)
    expect((await sharp(ergebnis).metadata()).width).toBe(PROFILBILD_GROESSE)
  })

  it('lehnt Dateien ab, die kein erlaubtes Bild sind, egal wie sie heißen (EC-6)', async () => {
    const text = new TextEncoder().encode('kein Bild').buffer as ArrayBuffer
    await expect(profilbildAufbereiten(text)).rejects.toBeInstanceOf(KeinBild)
    const gif = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#000' } }).gif().toBuffer()
    await expect(profilbildAufbereiten(gif.buffer.slice(gif.byteOffset, gif.byteOffset + gif.byteLength) as ArrayBuffer)).rejects.toBeInstanceOf(KeinBild)
  })
})

import { alsText, bilderIn, dokumentBereinigen, istEigenesBild } from "./wissen.dokument.rules"

const ICH = "u-1"
const BILD = "u-1/0b3c7a8e-1111-4222-8333-944455556666.webp"

describe("dokumentBereinigen – Positivliste (AC-12, EC-2)", () => {
  it("behält Absätze, Zwischenüberschriften, Fett, Listen, Links und eigene Bilder", () => {
    const dok = dokumentBereinigen(
      {
        type: "doc",
        content: [
          { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Mein Weg" }] },
          { type: "paragraph", content: [{ type: "text", text: "fett", marks: [{ type: "bold" }] }, { type: "text", text: "DHBW", marks: [{ type: "link", attrs: { href: "https://dhbw.de" } }] }] },
          { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Punkt" }] }] }] },
          { type: "image", attrs: { pfad: BILD, alt: "Team beim Dreh", src: "https://signiert/x" } },
        ],
      },
      ICH
    )
    expect(dok.content.map((b) => b.type)).toEqual(["heading", "paragraph", "bulletList", "image"])
    expect(dok.content[0]).toMatchObject({ attrs: { level: 2 } })
    expect(dok.content[3]).toEqual({ type: "image", attrs: { pfad: BILD, alt: "Team beim Dreh" } })
  })

  it("verwirft alles andere: fremde Knoten, Code, gefährliche Links, fremde Bilder, eigene Attribute", () => {
    const dok = dokumentBereinigen(
      {
        type: "doc",
        content: [
          { type: "codeBlock", content: [{ type: "text", text: "rm -rf" }] },
          { type: "paragraph", attrs: { style: "x" }, content: [{ type: "text", text: "klick", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }, { type: "italic" }] }] },
          { type: "image", attrs: { pfad: "u-2/0b3c7a8e-1111-4222-8333-944455556666.webp", alt: "fremd" } },
          { type: "image", attrs: { pfad: "../profilfotos/u-1/x.webp", alt: "Ausbruch" } },
          { type: "html", text: "<script>alert(1)</script>" },
        ],
      },
      ICH
    )
    expect(dok).toEqual({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "klick" }] }] })
  })

  it("macht aus Unsinn ein leeres Dokument und kürzt lange Bildbeschreibungen", () => {
    expect(dokumentBereinigen("<p>hi</p>", ICH)).toEqual({ type: "doc", content: [] })
    const dok = dokumentBereinigen({ type: "doc", content: [{ type: "image", attrs: { pfad: BILD, alt: "x".repeat(300) } }] }, ICH)
    expect((dok.content[0] as { attrs: { alt: string } }).attrs.alt).toHaveLength(150)
  })
})

describe("alsText und bilderIn", () => {
  it("liefert reinen Text für Suche und Länge, und die Bilder in Reihenfolge (EC-4, AC-15)", () => {
    const dok = dokumentBereinigen(
      {
        type: "doc",
        content: [
          { type: "heading", content: [{ type: "text", text: "Titel" }] },
          { type: "image", attrs: { pfad: BILD, alt: "a" } },
          { type: "paragraph", content: [{ type: "text", text: "Zeile" }, { type: "hardBreak" }, { type: "text", text: "zwei" }] },
          { type: "orderedList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Eins" }] }] }] },
        ],
      },
      ICH
    )
    expect(alsText(dok)).toBe("Titel\n\nZeile\nzwei\n\nEins")
    expect(bilderIn(dok)).toEqual([BILD])
  })

  it("erkennt nur eigene, vom Upload benannte Bilder", () => {
    expect(istEigenesBild(ICH, BILD)).toBe(true)
    expect(istEigenesBild(ICH, "u-1/mein-bild.webp")).toBe(false)
  })
})

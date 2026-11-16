// The editor document of a post (Tiptap JSON) – checked against a positive list on the server, so only
// paragraphs, level-2 headings, bold, lists, http(s) links and the author's own images get stored
// (PROJ-9 AC-12, AC-14, EC-2). Pure: no framework, no IO.

export const MAX_BILDER = 10
export const MAX_BILDBESCHREIBUNG = 150

export type Marke = { type: "bold" } | { type: "link"; attrs: { href: string } }
export type TextKnoten = { type: "text"; text: string; marks?: Marke[] }
export type Umbruch = { type: "hardBreak" }
export type Inline = TextKnoten | Umbruch
export type Absatz = { type: "paragraph"; content?: Inline[] }
export type Ueberschrift = { type: "heading"; attrs: { level: 2 }; content?: Inline[] }
export type Punkt = { type: "listItem"; content: Absatz[] }
export type Liste = { type: "bulletList" | "orderedList"; content: Punkt[] }
/** `pfad` is the file in the private bucket; `src` is only filled for display (signed address). */
export type Bild = { type: "image"; attrs: { pfad: string; alt: string; src?: string } }
export type Block = Absatz | Ueberschrift | Liste | Bild
export type Dokument = { type: "doc"; content: Block[] }

type Roh = { type?: unknown; text?: unknown; attrs?: Record<string, unknown>; marks?: unknown; content?: unknown }

function istObjekt(x: unknown): x is Roh {
  return typeof x === "object" && x !== null
}

function liste(x: unknown): unknown[] {
  return Array.isArray(x) ? x : []
}

/** Only http(s) – no javascript:, data: or the like. */
export function sichererLink(href: unknown): string | null {
  if (typeof href !== "string") return null
  try {
    const url = new URL(href)
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null
  } catch {
    return null
  }
}

/** The images a member may use: in their own folder, with the names the upload gives them. */
export function istEigenesBild(nutzerId: string, pfad: unknown): pfad is string {
  return typeof pfad === "string" && new RegExp(`^${nutzerId}/[0-9a-f-]{36}\\.webp$`).test(pfad)
}

function marken(roh: unknown): Marke[] | undefined {
  const ergebnis: Marke[] = []
  for (const m of liste(roh)) {
    if (!istObjekt(m)) continue
    if (m.type === "bold") ergebnis.push({ type: "bold" })
    if (m.type === "link") {
      const href = sichererLink(m.attrs?.href)
      if (href) ergebnis.push({ type: "link", attrs: { href } })
    }
  }
  return ergebnis.length ? ergebnis : undefined
}

function inline(roh: unknown): Inline[] {
  const ergebnis: Inline[] = []
  for (const k of liste(roh)) {
    if (!istObjekt(k)) continue
    if (k.type === "hardBreak") ergebnis.push({ type: "hardBreak" })
    if (k.type === "text" && typeof k.text === "string" && k.text) {
      const m = marken(k.marks)
      ergebnis.push(m ? { type: "text", text: k.text, marks: m } : { type: "text", text: k.text })
    }
  }
  return ergebnis
}

function absatz(roh: Roh): Absatz {
  const content = inline(roh.content)
  return content.length ? { type: "paragraph", content } : { type: "paragraph" }
}

function punkte(roh: unknown): Punkt[] {
  const ergebnis: Punkt[] = []
  for (const p of liste(roh)) {
    if (!istObjekt(p) || p.type !== "listItem") continue
    // Only paragraphs inside a list item; anything nested is flattened into paragraphs.
    const absaetze = liste(p.content).filter(istObjekt).filter((k) => k.type === "paragraph").map(absatz)
    ergebnis.push({ type: "listItem", content: absaetze.length ? absaetze : [{ type: "paragraph" }] })
  }
  return ergebnis
}

/** The positive list: everything not named here is dropped. Images must be the author's own. */
export function dokumentBereinigen(roh: unknown, nutzerId: string): Dokument {
  const bloecke: Block[] = []
  const rohDok = istObjekt(roh) && roh.type === "doc" ? roh : { content: [] }
  for (const b of liste(rohDok.content)) {
    if (!istObjekt(b)) continue
    if (b.type === "paragraph") bloecke.push(absatz(b))
    else if (b.type === "heading") {
      const content = inline(b.content)
      bloecke.push(content.length ? { type: "heading", attrs: { level: 2 }, content } : { type: "heading", attrs: { level: 2 } })
    } else if (b.type === "bulletList" || b.type === "orderedList") {
      const content = punkte(b.content)
      if (content.length) bloecke.push({ type: b.type, content })
    } else if (b.type === "image" && istEigenesBild(nutzerId, b.attrs?.pfad)) {
      const alt = typeof b.attrs?.alt === "string" ? b.attrs.alt.trim().slice(0, MAX_BILDBESCHREIBUNG) : ""
      bloecke.push({ type: "image", attrs: { pfad: b.attrs!.pfad as string, alt: alt || "Bild" } })
    }
  }
  return { type: "doc", content: bloecke }
}

function inlineText(content: Inline[] | undefined): string {
  return (content ?? []).map((k) => (k.type === "text" ? k.text : "\n")).join("")
}

/** Plain text for search, short text and the length limit (EC-4). */
export function alsText(dok: Dokument): string {
  return dok.content
    .map((b) => {
      if (b.type === "image") return ""
      if (b.type === "bulletList" || b.type === "orderedList") return b.content.map((p) => p.content.map((a) => inlineText(a.content)).join("\n")).join("\n")
      return inlineText((b as Absatz | Ueberschrift).content)
    })
    .filter(Boolean)
    .join("\n\n")
    .trim()
}

/** The image files a document uses, in order – the first one is the cover image (AC-15). */
export function bilderIn(dok: Dokument | null | undefined): string[] {
  return (dok?.content ?? []).filter((b): b is Bild => b.type === "image").map((b) => b.attrs.pfad)
}

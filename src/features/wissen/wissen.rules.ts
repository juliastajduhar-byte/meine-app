// Pure rules for "Wissen & Insights": topics, the small Markdown selection (AC-12), short texts,
// filters and the toolbar. No framework, no IO (see .dependency-cruiser.cjs → pure-rules).
import type { Thema, WissenFilter } from "./wissen.schema"

export const THEMA_NAMEN: Record<Thema, string> = {
  "alumni-story": "Alumni-Story",
  karriere: "Karriere & Berufseinstieg",
  "studium-praxis": "Studium & Praxis",
  "tools-skills": "Tools & Skills",
  selbststaendigkeit: "Selbstständigkeit",
  "branche-trends": "Branche & Trends",
}

// --- Markdown selection → blocks. Only these shapes exist; everything else stays plain text (EC-2).

export type Inline = { art: "text"; text: string } | { art: "fett"; teile: Inline[] } | { art: "link"; text: string; href: string }

export type Block =
  | { art: "ueberschrift"; teile: Inline[] }
  | { art: "absatz"; teile: Inline[] }
  | { art: "liste"; geordnet: boolean; punkte: Inline[][] }

const LINK = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/
const ADRESSE = /https?:\/\/[^\s<>()]+/
const FETT = /\*\*([^*\n]+?)\*\*/

/** Only http(s) addresses become links – no javascript:, data: or the like. */
function sichereAdresse(href: string): string | null {
  try {
    const url = new URL(href)
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null
  } catch {
    return null
  }
}

function inline(text: string, mitFett = true): Inline[] {
  const teile: Inline[] = []
  let rest = text
  while (rest) {
    const treffer = [
      { art: "link" as const, m: LINK.exec(rest) },
      { art: "adresse" as const, m: ADRESSE.exec(rest) },
      ...(mitFett ? [{ art: "fett" as const, m: FETT.exec(rest) }] : []),
    ]
      .filter((t) => t.m)
      .sort((a, b) => a.m!.index - b.m!.index)[0]
    if (!treffer) {
      teile.push({ art: "text", text: rest })
      break
    }
    const m = treffer.m!
    let ganz = m[0]
    if (m.index > 0) teile.push({ art: "text", text: rest.slice(0, m.index) })
    if (treffer.art === "fett") {
      teile.push({ art: "fett", teile: inline(m[1]!, false) })
    } else if (treffer.art === "link") {
      const href = sichereAdresse(m[2]!)
      teile.push(href ? { art: "link", text: m[1]!, href } : { art: "text", text: ganz })
    } else {
      // A sentence's full stop or comma after an address is not part of it.
      ganz = ganz.replace(/[.,;:!?]+$/, "")
      const href = sichereAdresse(ganz)
      teile.push(href ? { art: "link", text: ganz, href } : { art: "text", text: ganz })
    }
    rest = rest.slice(m.index + ganz.length)
  }
  return teile
}

/** AC-12: "## Überschrift", "**fett**", "- Punkt", "1. Punkt", "[Text](https://…)", blank line = new paragraph. */
export function zerlege(text: string): Block[] {
  const bloecke: Block[] = []
  let absatz: string[] = []
  let liste: { geordnet: boolean; punkte: Inline[][] } | null = null

  const absatzZu = () => {
    if (absatz.length) bloecke.push({ art: "absatz", teile: inline(absatz.join("\n")) })
    absatz = []
  }
  const listeZu = () => {
    if (liste) bloecke.push({ art: "liste", ...liste })
    liste = null
  }

  for (const zeile of text.replace(/\r\n?/g, "\n").split("\n")) {
    const ueberschrift = /^#{1,3}\s+(.+)$/.exec(zeile)
    const punkt = /^\s*[-*]\s+(.+)$/.exec(zeile)
    const nummer = /^\s*\d+[.)]\s+(.+)$/.exec(zeile)
    if (ueberschrift) {
      absatzZu()
      listeZu()
      bloecke.push({ art: "ueberschrift", teile: inline(ueberschrift[1]!.trim()) })
    } else if (punkt || nummer) {
      absatzZu()
      const geordnet = Boolean(nummer)
      if (!liste || liste.geordnet !== geordnet) {
        listeZu()
        liste = { geordnet, punkte: [] }
      }
      liste.punkte.push(inline((punkt ?? nummer)![1]!.trim()))
    } else if (!zeile.trim()) {
      absatzZu()
      listeZu()
    } else {
      listeZu()
      absatz.push(zeile)
    }
  }
  absatzZu()
  listeZu()
  return bloecke
}

/** AC-1: the start of the text without formatting marks, cut after about 180 characters. */
export function kurztext(text: string, laenge = 180): string {
  const rein = text
    .replace(new RegExp(LINK.source, "g"), "$1")
    .replace(/^#{1,3}\s+/gm, "")
    .replace(/^\s*([-*]|\d+[.)])\s+/gm, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
  return rein.length > laenge ? `${rein.slice(0, laenge - 1).trimEnd()}…` : rein
}

export type BeitragKurz = {
  id: string
  titel: string
  thema: Thema
  text: string
  erstelltAm: string
}

/** AC-2: topic and search term (title and text) combined. */
export function beitraegeFiltern<T extends BeitragKurz>(beitraege: T[], filter: WissenFilter): T[] {
  const begriff = filter.q.toLocaleLowerCase("de-DE")
  return beitraege.filter(
    (b) =>
      (filter.thema === "alle" || b.thema === filter.thema) &&
      (!begriff || `${b.titel} ${b.text}`.toLocaleLowerCase("de-DE").includes(begriff))
  )
}

export function datum(iso: string): string {
  return new Date(iso).toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Berlin" })
}

// --- Toolbar (AC-12): puts the marks around the selection and says where the selection is afterwards.

export type Format = "ueberschrift" | "fett" | "liste" | "nummern" | "link"
export type Bearbeitet = { text: string; start: number; ende: number }

function zeilenBereich(text: string, start: number, ende: number) {
  const von = text.lastIndexOf("\n", Math.max(0, start - 1)) + 1
  const bisRoh = text.indexOf("\n", ende)
  return { von: start === 0 ? 0 : von, bis: bisRoh === -1 ? text.length : bisRoh }
}

export function formatEinfuegen(text: string, start: number, ende: number, format: Format): Bearbeitet {
  const auswahl = text.slice(start, ende)
  if (format === "fett") {
    const inhalt = auswahl || "fetter Text"
    return { text: `${text.slice(0, start)}**${inhalt}**${text.slice(ende)}`, start: start + 2, ende: start + 2 + inhalt.length }
  }
  if (format === "link") {
    const beschriftung = auswahl || "Linktext"
    const neu = `[${beschriftung}](https://)`
    const cursor = start + beschriftung.length + 3 + "https://".length
    return { text: `${text.slice(0, start)}${neu}${text.slice(ende)}`, start: cursor, ende: cursor }
  }
  const { von, bis } = zeilenBereich(text, start, ende)
  const zeilen = text.slice(von, bis).split("\n")
  const neu = zeilen
    .map((z, i) => {
      const ohne = z.replace(/^(#{1,3}\s+|\s*[-*]\s+|\s*\d+[.)]\s+)/, "")
      if (format === "ueberschrift") return `## ${ohne || "Zwischenüberschrift"}`
      if (format === "liste") return `- ${ohne}`
      return `${i + 1}. ${ohne}`
    })
    .join("\n")
  return { text: `${text.slice(0, von)}${neu}${text.slice(bis)}`, start: von, ende: von + neu.length }
}

// --- Older posts were written in Markdown; the editor opens them as a document.

type DokInline = { type: "text"; text: string; marks?: ({ type: "bold" } | { type: "link"; attrs: { href: string } })[] }

function alsDokInline(teile: Inline[], fett = false): DokInline[] {
  return teile.flatMap((t): DokInline[] => {
    if (t.art === "fett") return alsDokInline(t.teile, true)
    const marks: DokInline["marks"] = []
    if (fett) marks.push({ type: "bold" })
    if (t.art === "link") marks.push({ type: "link", attrs: { href: t.href } })
    const text = t.text
    return text ? [marks.length ? { type: "text", text, marks } : { type: "text", text }] : []
  })
}

/** The Markdown of an older post as an editor document (same shapes the editor allows). */
export function markdownAlsDokument(text: string) {
  return {
    type: "doc",
    content: zerlege(text).map((b) =>
      b.art === "ueberschrift"
        ? { type: "heading", attrs: { level: 2 }, content: alsDokInline(b.teile) }
        : b.art === "absatz"
          ? { type: "paragraph", content: alsDokInline(b.teile) }
          : {
              type: b.geordnet ? "orderedList" : "bulletList",
              content: b.punkte.map((p) => ({ type: "listItem", content: [{ type: "paragraph", content: alsDokInline(p) }] })),
            }
    ),
  }
}

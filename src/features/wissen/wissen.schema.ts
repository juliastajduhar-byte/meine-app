import { z } from "zod"

// Validation for posts in "Wissen & Insights" (PROJ-9). Form and Server Actions use the same schemas.

export const THEMEN = ["alumni-story", "karriere", "studium-praxis", "tools-skills", "selbststaendigkeit", "branche-trends"] as const
export type Thema = (typeof THEMEN)[number]

export const MAX_TEXT = 10000

export const MELDUNGEN_WISSEN = {
  titel: "Der Titel braucht 5 bis 120 Zeichen.",
  thema: "Bitte wähl ein Thema.",
  textKurz: "Schreib bitte mindestens 20 Zeichen.",
  textLang: `Dein Beitrag ist zu lang – bitte höchstens ${MAX_TEXT.toLocaleString("de-DE")} Zeichen.`,
} as const

export const beitragEingabe = z.object({
  titel: z.string().trim().min(5, { error: MELDUNGEN_WISSEN.titel }).max(120, { error: MELDUNGEN_WISSEN.titel }),
  thema: z.enum(THEMEN, { error: MELDUNGEN_WISSEN.thema }),
  // EC-4
  text: z.string().trim().min(20, { error: MELDUNGEN_WISSEN.textKurz }).max(MAX_TEXT, { error: MELDUNGEN_WISSEN.textLang }),
  // EC-1: the form's id for this post.
  clientId: z.uuid(),
})
export type BeitragFormularWerte = z.input<typeof beitragEingabe>

/** AC-2: search and topic live in the address; unknown values fall back to "alle". */
export const wissenFilter = z.object({
  q: z.string().trim().max(60).catch(""),
  thema: z.enum(["alle", ...THEMEN]).catch("alle"),
})
export type WissenFilter = z.output<typeof wissenFilter>

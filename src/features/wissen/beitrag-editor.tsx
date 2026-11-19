"use client"

import * as React from "react"
import Image from "@tiptap/extension-image"
import { EditorContent, useEditor, useEditorState, type JSONContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Bold, Heading2, ImagePlus, Link2, List, ListOrdered } from "lucide-react"
import { feldKlassen, Meldung } from "@/components/formular-teile"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { ERLAUBTE_BILDTYPEN, MAX_FOTO_BYTES, MELDUNGEN_PROFIL } from "@/features/profil/profil.schema"
import { beitragsbildHochladen } from "./wissen.actions"
import { MAX_BILDBESCHREIBUNG, MAX_BILDER, sichererLink } from "./wissen.dokument.rules"

// The image node keeps the file path next to the (signed, short-lived) display address.
const BeitragsBild = Image.extend({
  addAttributes() {
    return { ...this.parent?.(), pfad: { default: null } }
  },
}).configure({ inline: false, allowBase64: false, HTMLAttributes: { class: "my-2 max-h-[420px] w-auto rounded-lg" } })

// Counts images in lists too – the same count the server checks (BUG-2).
function anzahlBilder(dok: JSONContent | undefined): number {
  return (dok?.content ?? []).reduce((n, b) => n + (b.type === "image" ? 1 : anzahlBilder(b)), 0)
}

// AC-12, AC-14, AC-17: formatting is visible while writing; only the allowed shapes exist in this editor.
export function BeitragEditor({
  inhalt,
  onChange,
  beschriebenVon,
  ungueltig,
}: {
  inhalt: JSONContent | string
  onChange: (dok: JSONContent, text: string) => void
  beschriebenVon?: string
  ungueltig?: boolean
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2] },
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        italic: false,
        underline: false,
        link: { openOnClick: false, autolink: true, protocols: ["http", "https"], defaultProtocol: "https" },
      }),
      BeitragsBild,
    ],
    content: inhalt,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": "text-label",
        ...(beschriebenVon ? { "aria-describedby": beschriebenVon } : {}),
        ...(ungueltig ? { "aria-invalid": "true" } : {}),
        class:
          "beitrag-editor min-h-[320px] rounded-lg bg-muted px-5 py-4 text-[17px] leading-relaxed outline-none focus-visible:bg-background focus-visible:ring-[1.5px] focus-visible:ring-foreground [&_h2]:mt-3 [&_h2]:text-xl [&_h2]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_a]:underline",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.getJSON(), e.getText()),
  })

  const aktiv = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      ueberschrift: e?.isActive("heading", { level: 2 }) ?? false,
      fett: e?.isActive("bold") ?? false,
      liste: e?.isActive("bulletList") ?? false,
      nummern: e?.isActive("orderedList") ?? false,
      link: e?.isActive("link") ?? false,
    }),
  })

  const [linkOffen, setLinkOffen] = React.useState(false)
  const [linkAdresse, setLinkAdresse] = React.useState("")
  const [bildOffen, setBildOffen] = React.useState(false)

  function linkSetzen() {
    if (!editor) return
    const href = sichererLink(/^https?:\/\//.test(linkAdresse) ? linkAdresse : `https://${linkAdresse}`)
    if (!href) return
    const kette = editor.chain().focus()
    if (editor.state.selection.empty) kette.insertContent({ type: "text", text: linkAdresse, marks: [{ type: "link", attrs: { href } }] }).run()
    else kette.extendMarkRange("link").setLink({ href }).run()
    setLinkOffen(false)
    setLinkAdresse("")
  }

  const knoepfe = [
    { label: "Zwischenüberschrift", icon: Heading2, an: aktiv?.ueberschrift, tun: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Fett", icon: Bold, an: aktiv?.fett, tun: () => editor?.chain().focus().toggleBold().run() },
    { label: "Aufzählung", icon: List, an: aktiv?.liste, tun: () => editor?.chain().focus().toggleBulletList().run() },
    { label: "Nummerierte Liste", icon: ListOrdered, an: aktiv?.nummern, tun: () => editor?.chain().focus().toggleOrderedList().run() },
    {
      label: "Link einfügen",
      icon: Link2,
      an: aktiv?.link,
      tun: () => {
        setLinkAdresse(editor?.getAttributes("link").href ?? "")
        setLinkOffen(true)
      },
    },
  ]

  return (
    <div className="grid gap-2">
      <div role="toolbar" aria-label="Text formatieren" className="flex flex-wrap gap-1">
        {knoepfe.map(({ label, icon: Icon, an, tun }) => (
          <Button
            key={label}
            type="button"
            variant="outline"
            size="icon"
            title={label}
            aria-pressed={Boolean(an)}
            className={cn("size-9 rounded-lg", an && "border-foreground bg-foreground text-background hover:bg-foreground/90")}
            onClick={tun}
          >
            <Icon aria-hidden="true" className="size-4" />
            <span className="sr-only">{label}</span>
          </Button>
        ))}
        <Button type="button" variant="outline" className="h-9 rounded-lg px-3" onClick={() => setBildOffen(true)}>
          <ImagePlus aria-hidden="true" className="size-4" />
          Bild einfügen
        </Button>
      </div>

      <EditorContent editor={editor} />

      <Dialog open={linkOffen} onOpenChange={setLinkOffen}>
        <DialogContent>
          <DialogTitle className="pr-12">Link einfügen</DialogTitle>
          <DialogDescription>Markierter Text wird zum Link. Ohne Markierung wird die Adresse selbst eingefügt.</DialogDescription>
          <div className="grid gap-2">
            <Label htmlFor="link-adresse">Adresse</Label>
            <Input
              id="link-adresse"
              value={linkAdresse}
              onChange={(e) => setLinkAdresse(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  linkSetzen()
                }
              }}
              placeholder="z. B. https://www.dhbw-mannheim.de"
              className={feldKlassen}
            />
          </div>
          <DialogFooter className="gap-2">
            {aktiv?.link && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  editor?.chain().focus().extendMarkRange("link").unsetLink().run()
                  setLinkOffen(false)
                }}
              >
                Link entfernen
              </Button>
            )}
            <Button type="button" onClick={linkSetzen} disabled={!linkAdresse.trim()}>
              Einfügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BildDialog
        offen={bildOffen}
        onOffen={setBildOffen}
        voll={anzahlBilder(editor?.getJSON()) >= MAX_BILDER}
        onEingefuegt={({ adresse, pfad, alt }) => {
          editor?.chain().focus().insertContent({ type: "image", attrs: { src: adresse, alt, pfad } }).run()
        }}
      />
    </div>
  )
}

// AC-14, AC-17, EC-6: choose a file, describe it, upload – then it appears where the cursor is.
export function BildDialog({
  offen,
  onOffen,
  voll,
  onEingefuegt,
}: {
  offen: boolean
  onOffen: (offen: boolean) => void
  voll: boolean
  onEingefuegt: (bild: { adresse: string; pfad: string; alt: string }) => void
}) {
  const [datei, setDatei] = React.useState<File | null>(null)
  const [alt, setAlt] = React.useState("")
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [laedt, starten] = React.useTransition()

  function schliessen(neu: boolean) {
    if (laedt) return
    if (!neu) {
      setDatei(null)
      setAlt("")
      setFehler(null)
    }
    onOffen(neu)
  }

  function hochladen() {
    if (!datei) return setFehler("Bitte wähl ein Bild aus.")
    if (datei.size > MAX_FOTO_BYTES || !(ERLAUBTE_BILDTYPEN as readonly string[]).includes(datei.type)) return setFehler(MELDUNGEN_PROFIL.foto)
    if (!alt.trim()) return setFehler("Bitte beschreib kurz, was auf dem Bild zu sehen ist.")
    setFehler(null)
    const daten = new FormData()
    daten.append("bild", datei)
    starten(async () => {
      const antwort = await beitragsbildHochladen(daten)
      if (antwort.status === "fehler") return setFehler(antwort.meldung)
      onEingefuegt({ adresse: antwort.adresse, pfad: antwort.pfad, alt: alt.trim() })
      setDatei(null)
      setAlt("")
      onOffen(false)
    })
  }

  return (
    <Dialog open={offen} onOpenChange={schliessen}>
      <DialogContent>
        <DialogTitle className="pr-12">Bild einfügen</DialogTitle>
        <DialogDescription>
          Nur Bilder, an denen du die Rechte hast. Personen nur mit ihrem Einverständnis. JPG, PNG oder WebP bis 5 MB. Sehen nur eingeloggte Mitglieder.
        </DialogDescription>
        {voll ? (
          <Meldung art="info">Dieser Beitrag hat schon {MAX_BILDER} Bilder – mehr gehen nicht.</Meldung>
        ) : (
          <div className="grid gap-4">
            {fehler && <Meldung art="fehler">{fehler}</Meldung>}
            <div className="grid gap-2">
              <Label htmlFor="bild-datei">Bild</Label>
              <Input
                id="bild-datei"
                type="file"
                accept={ERLAUBTE_BILDTYPEN.join(",")}
                onChange={(e) => setDatei(e.target.files?.[0] ?? null)}
                className="h-auto rounded-lg py-2"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bild-beschreibung">
                Bildbeschreibung<span className="text-primary" aria-hidden="true"> *</span>
              </Label>
              <Textarea
                id="bild-beschreibung"
                value={alt}
                maxLength={MAX_BILDBESCHREIBUNG}
                rows={2}
                required
                onChange={(e) => setAlt(e.target.value)}
                placeholder="z. B. Unser Team beim Videodreh auf dem Campus"
                aria-describedby="bild-beschreibung-hinweis"
                className="rounded-lg border-0 bg-muted px-4 py-3 shadow-none"
              />
              <p id="bild-beschreibung-hinweis" className="text-xs text-muted-foreground">
                Für alle, die das Bild nicht sehen können – Screenreader lesen sie vor.
              </p>
            </div>
          </div>
        )}
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={() => schliessen(false)} disabled={laedt}>
            Abbrechen
          </Button>
          {!voll && (
            <Button type="button" onClick={hochladen} disabled={laedt}>
              {laedt ? "Wird hochgeladen …" : "Einfügen"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

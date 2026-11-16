import { Lock } from "lucide-react"
import { Kachel } from "@/components/kachel"
import { ProfilAvatar } from "@/components/profil-avatar"
import { Badge } from "@/components/ui/badge"
import { initialen, type SichtbaresProfil } from "./profil.rules"

export type PrivatesFeld = "stadt" | "beruf" | "linkedin"

// A profile as a card. Other members (and the preview, AC-9) get only the visible fields;
// the own view passes all fields and marks the ones only the member sees (AC-7).
export function ProfilKarte({
  profil,
  fotoAdresse,
  nurFuerDich = [],
}: {
  profil: SichtbaresProfil
  fotoAdresse: string | null
  nurFuerDich?: PrivatesFeld[]
}) {
  const name = [profil.vorname, profil.nachname].filter(Boolean).join(" ")
  const privat = (feld: PrivatesFeld) =>
    nurFuerDich.includes(feld) ? (
      <span className="ml-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
        <Lock aria-hidden="true" className="size-3" />
        nur für dich sichtbar
      </span>
    ) : null

  return (
    <Kachel ton="weiss" className="grid gap-6 p-6 md:grid-cols-[auto_minmax(0,1fr)] md:p-8">
      <ProfilAvatar fotoAdresse={fotoAdresse} initialen={initialen(profil.vorname, profil.nachname)} name={name} groesse="gross" />
      <div className="grid content-start gap-4">
        <div>
          {/* AC-10: everything below is plain text – React escapes it, nothing is rendered as HTML. */}
          <h2 className="display text-[clamp(36px,6vw,64px)]">{name}</h2>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            {profil.studiengang && <Badge variant={profil.studiengang === "MMK" ? "mmk" : "mpg"}>{profil.studiengang}</Badge>}
            {profil.abschlussjahr && <span>Jahrgang {profil.abschlussjahr}</span>}
          </p>
        </div>
        <dl className="grid gap-2 text-sm">
          {profil.beruf && (
            <div>
              <dt className="sr-only">Beruf / Firma</dt>
              <dd>
                {profil.beruf}
                {privat("beruf")}
              </dd>
            </div>
          )}
          {profil.stadt && (
            <div>
              <dt className="sr-only">Stadt</dt>
              <dd>
                {profil.stadt}
                {privat("stadt")}
              </dd>
            </div>
          )}
          {profil.linkedin && (
            <div>
              <dt className="sr-only">LinkedIn</dt>
              <dd>
                <a href={profil.linkedin} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-primary">
                  LinkedIn-Profil
                </a>
                {privat("linkedin")}
              </dd>
            </div>
          )}
        </dl>
        {profil.kurzvorstellung && <p className="max-w-[60ch] whitespace-pre-line">{profil.kurzvorstellung}</p>}
        {profil.interessen.length > 0 && (
          <ul aria-label="Interessen" className="flex flex-wrap gap-1.5">
            {profil.interessen.map((i) => (
              <li key={i} className="rounded-full bg-muted px-3 py-1 text-xs">
                {i}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Kachel>
  )
}

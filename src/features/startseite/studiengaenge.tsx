import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { studiengaenge } from "./startseite.content"

export function Studiengaenge() {
  return (
    <section aria-labelledby="studiengaenge-titel" className="bg-muted">
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
        <h2 id="studiengaenge-titel" className="text-3xl font-bold tracking-tight">
          {studiengaenge.titel}
        </h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {studiengaenge.eintraege.map((e) => (
            <li key={e.kuerzel}>
              <Card className="h-full">
                <CardHeader>
                  <Badge className="w-fit text-base">
                    <h3>{e.kuerzel}</h3>
                  </Badge>
                </CardHeader>
                <CardContent className="text-muted-foreground">{e.text}</CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

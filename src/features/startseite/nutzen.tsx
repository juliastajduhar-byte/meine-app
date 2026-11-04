import { BookOpen, Briefcase, Heart, Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { nutzen } from "./startseite.content"

const icons = { users: Users, briefcase: Briefcase, book: BookOpen, heart: Heart }

export function Nutzen() {
  return (
    <section aria-labelledby="nutzen-titel" className="mx-auto max-w-6xl px-4 py-12 md:py-20">
      <h2 id="nutzen-titel" className="text-3xl font-bold tracking-tight">
        {nutzen.titel}
      </h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {nutzen.karten.map((k) => {
          const Icon = icons[k.icon]
          return (
            <li key={k.titel}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <Icon aria-hidden="true" className="h-8 w-8 text-primary" />
                  <CardTitle className="pt-2 text-xl">
                    <h3>{k.titel}</h3>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">{k.text}</CardContent>
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

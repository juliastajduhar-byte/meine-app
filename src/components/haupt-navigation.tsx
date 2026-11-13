"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

// Main navigation for members (AC-2, AC-3). Jobbörse, members and chats are reached via the dashboard;
// "Mein Profil" is the circle top right (ProfilLink).
export const NAV_PUNKTE = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/wissen", label: "Wissen & Insights" },
] as const

export function istAktiv(pfad: string, href: string) {
  return pfad === href || pfad.startsWith(href + "/")
}

export function HauptNavigation({
  variante = "tabs",
  onNavigieren,
}: {
  variante?: "tabs" | "liste"
  onNavigieren?: () => void
}) {
  const pfad = usePathname()
  return (
    <nav aria-label="Hauptnavigation">
      <ul className={variante === "tabs" ? "flex items-center gap-1.5" : "grid gap-2"}>
        {NAV_PUNKTE.map((punkt) => {
          const aktiv = istAktiv(pfad, punkt.href)
          return (
            <li key={punkt.href}>
              <Link
                href={punkt.href}
                aria-current={aktiv ? "page" : undefined}
                onClick={onNavigieren}
                className={cn(
                  "inline-flex items-center rounded-full border text-sm font-medium uppercase tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  variante === "tabs" ? "h-9 px-4 text-xs" : "h-12 w-full px-5",
                  aktiv ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted"
                )}
              >
                {punkt.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

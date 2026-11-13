"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { istAktiv } from "./haupt-navigation"

// "Mein Profil" as the circle top right (AC-2): one click leads straight to the profile page –
// no menu in between. Shows the initial until profiles have a photo (PROJ-4).
export function ProfilLink({ email, beiKlick }: { email: string; beiKlick?: () => void }) {
  const aktiv = istAktiv(usePathname(), "/profil")
  return (
    <Link
      href="/profil"
      onClick={beiKlick}
      aria-current={aktiv ? "page" : undefined}
      title={email}
      className="group flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="sr-only">Mein Profil</span>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-10 place-items-center rounded-full bg-grau text-sm font-bold uppercase text-white ring-offset-2 transition-shadow group-hover:ring-2 group-hover:ring-foreground",
          aktiv && "ring-2 ring-foreground"
        )}
      >
        {email.trim().charAt(0) || "?"}
      </span>
    </Link>
  )
}

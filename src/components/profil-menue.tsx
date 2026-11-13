"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { abmelden } from "@/lib/supabase/abmelden"

export function Anfangsbuchstabe({ email }: { email: string }) {
  return (
    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-grau text-sm font-bold uppercase text-white">
      {email.trim().charAt(0) || "?"}
    </span>
  )
}

// Profile menu for members (AC-2). Logout submits a form that lives outside the menu: a menu item
// closes the menu on select and would remove a form inside it before the browser sends it.
export function ProfilMenue({ email }: { email: string }) {
  const abmeldeFormular = React.useRef<HTMLFormElement>(null)

  return (
    <>
      <form ref={abmeldeFormular} action={abmelden} method="POST" hidden />
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Profilmenü öffnen (${email})`}
          className="flex items-center gap-1.5 rounded-full p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Anfangsbuchstabe email={email} />
          <ChevronDown className="size-4" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 rounded-lg p-2">
          {/* Long addresses are cut with an ellipsis; the full one stays in title and accessible text (EC-2). */}
          <DropdownMenuLabel title={email} className="truncate font-normal text-muted-foreground">
            {email}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild className="cursor-pointer rounded-md py-2.5">
            <Link href="/konto">Mein Konto</Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer rounded-md py-2.5"
            onSelect={(ereignis) => {
              ereignis.preventDefault()
              abmeldeFormular.current?.requestSubmit()
            }}
          >
            Abmelden
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

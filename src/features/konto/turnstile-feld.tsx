"use client"

import * as React from "react"
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile"

// Cloudflare Turnstile (AC-11). The widget writes its token into the hidden form field
// "cf-turnstile-response"; Supabase checks it server-side. A token works only once, so the
// form resets the widget after each answer via `zuruecksetzen`.
export function TurnstileFeld({
  zuruecksetzen,
  onBereit,
}: {
  /** Any value that changes after a submission (e.g. the action state). */
  zuruecksetzen?: unknown
  onBereit?: (bereit: boolean) => void
}) {
  const widget = React.useRef<TurnstileInstance>(null)
  const ersterLauf = React.useRef(true)

  React.useEffect(() => {
    if (ersterLauf.current) {
      ersterLauf.current = false
      return
    }
    widget.current?.reset()
    onBereit?.(false)
  }, [zuruecksetzen, onBereit])

  return (
    <Turnstile
      ref={widget}
      siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
      options={{ language: "de", theme: "light", responseFieldName: "cf-turnstile-response" }}
      onSuccess={() => onBereit?.(true)}
      onExpire={() => onBereit?.(false)}
      onError={() => onBereit?.(false)}
    />
  )
}

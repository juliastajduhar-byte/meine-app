// The recurring star mark, drawn in currentColor. Always decorative.
export function Stern({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={className}>
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <line x1="32" y1="4" x2="32" y2="60" />
        <line x1="4" y1="32" x2="60" y2="32" />
        <line x1="12" y1="12" x2="52" y2="52" />
        <line x1="52" y1="12" x2="12" y2="52" />
        <line x1="21" y1="6" x2="43" y2="58" />
        <line x1="43" y1="6" x2="21" y2="58" />
        <line x1="6" y1="21" x2="58" y2="43" />
        <line x1="6" y1="43" x2="58" y2="21" />
      </g>
    </svg>
  )
}

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { faq } from "./startseite.content"

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-titel" className="mx-auto max-w-3xl px-4 py-12 md:py-20">
      <h2 id="faq-titel" className="text-3xl font-bold tracking-tight">
        {faq.titel}
      </h2>
      <Accordion type="single" collapsible className="mt-8">
        {faq.fragen.map((f, i) => (
          <AccordionItem key={f.frage} value={`frage-${i}`}>
            <AccordionTrigger className="text-left text-base">{f.frage}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{f.antwort}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

import { render, screen, within } from "@testing-library/react"
import { DokumentAnzeige } from "./dokument-anzeige"
import type { Dokument } from "./wissen.dokument.rules"

// PROJ-9 BUG-2: what the positive list keeps inside a list item is also shown.
describe("DokumentAnzeige mit verschachtelten Listen", () => {
  it("zeigt Unterpunkte und Bilder im Listenpunkt", () => {
    const dok: Dokument = {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                { type: "paragraph", content: [{ type: "text", text: "Oberpunkt" }] },
                { type: "orderedList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Unterpunkt" }] }] }] },
                { type: "image", attrs: { pfad: "u-1/x.webp", alt: "Bild im Punkt", src: "https://signiert/x" } },
              ],
            },
          ],
        },
      ],
    }
    render(<DokumentAnzeige dokument={dok} />)
    const [ober] = screen.getAllByRole("listitem")
    expect(ober).toHaveTextContent("Oberpunkt")
    expect(within(ober!).getByRole("list")).toHaveTextContent("Unterpunkt")
    expect(within(ober!).getByRole("img", { name: "Bild im Punkt" })).toHaveAttribute("src", "https://signiert/x")
  })
})

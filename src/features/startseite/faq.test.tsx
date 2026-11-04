import { fireEvent, render, screen } from "@testing-library/react"
import { Faq } from "./faq"

describe("Faq", () => {
  it("klappt eine Antwort per Klick auf und wieder zu", () => {
    render(<Faq />)
    const frage = screen.getByRole("button", { name: "Was kostet das Netzwerk?" })
    expect(frage).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(frage)
    expect(frage).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("Die Teilnahme ist kostenlos.")).toBeVisible()
    fireEvent.click(frage)
    expect(frage).toHaveAttribute("aria-expanded", "false")
  })

  it("hat den Anker faq für den Footer-Link", () => {
    const { container } = render(<Faq />)
    expect(container.querySelector("#faq")).not.toBeNull()
  })
})

import { render, screen } from "@testing-library/react"
import { SiteFooter } from "./site-footer"

describe("SiteFooter", () => {
  it.each([
    ["Kontakt", "/kontakt"],
    ["Impressum", "/impressum"],
    ["Datenschutz", "/datenschutz"],
    ["FAQ", "/#faq"],
  ])("verlinkt %s", (name, href) => {
    render(<SiteFooter />)
    expect(screen.getByRole("link", { name })).toHaveAttribute("href", href)
  })

  it("ist ein footer-Landmark", () => {
    render(<SiteFooter />)
    expect(screen.getByRole("contentinfo")).toBeInTheDocument()
  })
})

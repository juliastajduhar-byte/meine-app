import { render, screen } from "@testing-library/react"
import { Studiengaenge } from "./studiengaenge"

describe("Studiengaenge", () => {
  it("zeigt MMK und MPG mit Beschreibung", () => {
    render(<Studiengaenge />)
    expect(screen.getByRole("heading", { level: 3, name: "MMK" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 3, name: "MPG" })).toBeInTheDocument()
    expect(screen.getAllByText(/DHBW Mannheim/)).toHaveLength(2)
  })
})

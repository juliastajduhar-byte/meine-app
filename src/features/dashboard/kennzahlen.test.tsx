import { render, screen, within } from "@testing-library/react"
import { Kennzahlen } from "./kennzahlen"

describe("Kennzahlen", () => {
  it("zeigt drei beschriftete Zahlen (AC-10)", () => {
    render(<Kennzahlen werte={{ aktiveChats: 12, gruppenchats: 5, mitglieder: 248 }} demo={false} />)
    const felder = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(felder.map((f) => f.textContent)).toEqual(["12Aktive Chats", "5Gruppenchats", "248Mitglieder im Netzwerk"])
    expect(screen.queryByText("Demo")).toBeNull()
  })

  it("kennzeichnet Beispielzahlen als Demo (AC-12)", () => {
    render(<Kennzahlen werte={{ aktiveChats: 12, gruppenchats: 5, mitglieder: 248 }} demo />)
    expect(screen.getByText("Demo")).toBeInTheDocument()
  })

  it("kürzt sehr große Zahlen (EC-3)", () => {
    render(<Kennzahlen werte={{ aktiveChats: 1, gruppenchats: 1, mitglieder: 12000 }} demo={false} />)
    expect(screen.getByText("999+")).toBeInTheDocument()
  })
})

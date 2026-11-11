import { render, screen } from "@testing-library/react"
import { AlumniStory } from "./alumni-story"
import { alumniStory } from "./startseite.content"

describe("AlumniStory", () => {
  it("zeigt ein Zitat mit Name, Beruf, Studiengang und Jahrgang", () => {
    const { container } = render(<AlumniStory />)
    expect(container.querySelector("blockquote")).toHaveTextContent(alumniStory.zitat)
    const unterschrift = container.querySelector("figcaption")!
    expect(unterschrift).toHaveTextContent(`${alumniStory.name}, ${alumniStory.beruf}`)
    expect(unterschrift).toHaveTextContent(`${alumniStory.studiengang} ${alumniStory.jahrgang}`)
  })

  it("kennzeichnet das erfundene Zitat als Demo und versteckt Deko-Bilder", () => {
    render(<AlumniStory />)
    expect(screen.getByRole("region", { name: alumniStory.titel })).toHaveTextContent("Demo")
    expect(screen.queryAllByRole("img")).toHaveLength(0)
  })
})

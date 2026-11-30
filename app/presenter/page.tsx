import type { Metadata } from "next"
import { Presenter } from "../../components/presenter"
import { deck } from "../../content/deck"
import { prepareDeck } from "../../lib/prepare-deck"

export const metadata: Metadata = {
  title: "Presenter",
  robots: { index: false, follow: false },
}

export default function PresenterPage() {
  return (
    <Presenter
      id={deck.id}
      title={deck.title}
      slides={prepareDeck(deck)}
      notes={deck.slides.map((slide) => slide.notes ?? "")}
    />
  )
}

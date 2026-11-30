import type { Metadata } from "next"
import { Deck } from "../../components/deck"
import { deck } from "../../content/deck"
import { prepareDeck } from "../../lib/prepare-deck"

export const metadata: Metadata = {
  title: deck.slides.length ? { absolute: deck.title } : "Deck",
  robots: { index: false },
}

export default function DeckPage() {
  return <Deck id={deck.id} title={deck.title} slides={prepareDeck(deck)} />
}

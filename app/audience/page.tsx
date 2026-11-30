import type { Metadata } from "next"
import { Deck } from "../../components/deck"
import { deck } from "../../content/deck"
import { prepareDeck } from "../../lib/prepare-deck"

export const metadata: Metadata = {
  title: "Audience",
  robots: { index: false, follow: false },
}

export default function AudiencePage() {
  return <Deck audience id={deck.id} title={deck.title} slides={prepareDeck(deck)} />
}

import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { defaultDeckRoutes } from "../../lib/deck-routes"
import { Deck } from "../../components/deck"
import { prepareWorkspace } from "../../lib/prepare-deck"
import { deck } from "../../content/deck"

export const metadata: Metadata = {
  title: "Deck",
  robots: { index: false },
}

export default function DeckPage() {
  if (deck.slides.length) redirect("/")
  return <Deck workspace={prepareWorkspace(deck, { ...defaultDeckRoutes, reader: "/deck" })} id={deck.id} title={deck.title} slides={[]} />
}

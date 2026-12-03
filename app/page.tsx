import type { Metadata } from "next"
import { defaultDeckRoutes } from "../lib/deck-routes"
import { Deck } from "../components/deck"
import { Landing } from "../components/landing"
import { deck } from "../content/deck"
import { prepareDeck, prepareWorkspace } from "../lib/prepare-deck"

export const metadata: Metadata = deck.slides.length
  ? { title: { absolute: deck.title } }
  : {
      title: { absolute: "Slideyard — Open-source presentation framework" },
      openGraph: {
        title: "Slideyard",
        description: "Build interactive web presentations with Markdown, MDX, and React.",
        type: "website",
      },
    }

export default function HomePage() {
  if (deck.slides.length) return <Deck workspace={prepareWorkspace(deck, defaultDeckRoutes)} id={deck.id} title={deck.title} slides={prepareDeck(deck)} />
  return <Landing />
}

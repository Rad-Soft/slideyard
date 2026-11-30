import type { Metadata } from "next"
import { Deck } from "../components/deck"
import { Landing } from "../components/landing"
import { deck } from "../content/deck"
import { prepareDeck } from "../lib/prepare-deck"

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
  if (deck.slides.length) return <Deck id={deck.id} title={deck.title} slides={prepareDeck(deck)} />
  return <Landing />
}

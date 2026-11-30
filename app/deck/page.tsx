import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Deck } from "../../components/deck"
import { deck } from "../../content/deck"

export const metadata: Metadata = {
  title: "Deck",
  robots: { index: false },
}

export default function DeckPage() {
  if (deck.slides.length) redirect("/")
  return <Deck id={deck.id} title={deck.title} slides={[]} />
}

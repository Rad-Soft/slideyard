import type { Metadata } from "next"
import { Deck } from "../../../components/deck"
import { demoDeck } from "../../../content/demo/deck"
import { demoDeckRoutes } from "../../../lib/deck-routes"
import { prepareDeck } from "../../../lib/prepare-deck"

export const metadata: Metadata = { title: "Demo audience", robots: { index: false, follow: false } }

export default function DemoAudiencePage() {
  return <Deck audience id={demoDeck.id} title={demoDeck.title} slides={prepareDeck(demoDeck)} routes={demoDeckRoutes} />
}

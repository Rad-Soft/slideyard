import type { Metadata } from "next"
import { Presenter } from "../../../components/presenter"
import { demoDeck } from "../../../content/demo/deck"
import { demoDeckRoutes } from "../../../lib/deck-routes"
import { prepareDeck } from "../../../lib/prepare-deck"

export const metadata: Metadata = { title: "Demo presenter", robots: { index: false, follow: false } }

export default function DemoPresenterPage() {
  return (
    <Presenter
      id={demoDeck.id}
      title={demoDeck.title}
      slides={prepareDeck(demoDeck)}
      notes={demoDeck.slides.map((slide) => slide.notes ?? "")}
      routes={demoDeckRoutes}
    />
  )
}

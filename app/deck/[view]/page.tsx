import { WorkspacePage, workspaceParams } from "../../../components/workspace-page"
import { deck } from "../../../content/deck"
import { defaultDeckRoutes } from "../../../lib/deck-routes"

export function generateStaticParams() { return workspaceParams(deck) }

export default async function DeckWorkspacePage({ params }: { params: Promise<{ view: string }> }) {
  return <WorkspacePage deck={deck} routes={deck.slides.length ? defaultDeckRoutes : { ...defaultDeckRoutes, reader: "/deck" }} view={(await params).view} />
}

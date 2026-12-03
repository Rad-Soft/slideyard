import { WorkspacePage, workspaceParams } from "../../../components/workspace-page"
import { demoDeck } from "../../../content/demo/deck"
import { demoDeckRoutes } from "../../../lib/deck-routes"

export function generateStaticParams() { return workspaceParams(demoDeck) }

export default async function DemoWorkspacePage({ params }: { params: Promise<{ view: string }> }) {
  return <WorkspacePage deck={demoDeck} routes={demoDeckRoutes} view={(await params).view} />
}

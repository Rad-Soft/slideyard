import { Play } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { DeckDefinition, WorkspaceView } from "../lib/define-deck"
import type { DeckRoutes } from "../lib/deck-routes"
import { prepareWorkspace } from "../lib/prepare-deck"
import { WorkspaceOutlineLinks, WorkspaceShell } from "./workspace-shell"

export function workspaceParams(deck: DeckDefinition) {
  return Object.entries(deck.views ?? {}).flatMap(([view, page]) => page ? [{ view }] : [])
}

export function WorkspacePage({ deck, routes, view }: {
  deck: DeckDefinition
  routes: DeckRoutes
  view: string
}) {
  const config = prepareWorkspace(deck, routes)
  if (view === "slides" || !config.tabs.some((tab) => tab.id === view)) notFound()
  const page = deck.views?.[view as WorkspaceView]
  if (!page) notFound()
  const Content = page.content
  const viewDeck = {
    id: deck.id,
    title: deck.title,
    slides: deck.slides.map(({ id, title, layout, group, minutes }) => ({ id, title, layout, group, minutes })),
  }

  return (
    <WorkspaceShell title={config.shortTitle} subtitle={config.subtitle} tabs={config.tabs} active={view}
      outline={page.anchors && <WorkspaceOutlineLinks label={page.title} links={page.anchors} />}
      actions={<Link className="workspace-action" href={routes.reader}><Play size={15} aria-hidden />Open the presentation</Link>}
    >
      <div className={"workspace-page workspace-page--" + view}>
        <header className="workspace-reader-title">
          <div><h1>{page.title}</h1>{page.summary && <p>{page.summary}</p>}</div>
        </header>
        <Content deck={viewDeck} />
      </div>
    </WorkspaceShell>
  )
}

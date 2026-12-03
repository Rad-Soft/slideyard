import type { ReactNode } from "react"
import type { DeckRoutes } from "./deck-routes"
import type { DeckDefinition, SlideLayout, WorkspaceView } from "./define-deck"

export type RenderedSlide = {
  id: string
  title: string
  content: ReactNode
  layout: SlideLayout
  group?: string
  source?: string
  author?: string
  position: number
}

export function prepareDeck(deck: DeckDefinition): RenderedSlide[] {
  return deck.slides.map(({ id, title, content: Content, layout = "standard", group, source }, index) => ({
    id,
    title,
    content: <Content />,
    layout,
    group,
    source,
    author: deck.author,
    position: index + 1,
  }))
}

export type WorkspaceTab = { id: WorkspaceView | "slides"; href: string; label: string }

const viewLabels = { demo: "Demo", docs: "Docs", run: "Run" } as const

export function prepareWorkspace(deck: DeckDefinition, routes: DeckRoutes) {
  const tabs: WorkspaceTab[] = [{ id: "slides", href: routes.reader, label: "Slides" }]
  for (const id of Object.keys(viewLabels) as WorkspaceView[]) {
    if (deck.views?.[id]) tabs.push({ id, href: routes.workspace + "/" + id, label: viewLabels[id] })
  }
  return { shortTitle: deck.shortTitle ?? deck.title, subtitle: deck.subtitle, tabs }
}

export type PresenterNote = { script: readonly string[]; references: readonly string[]; minutes?: number }

export function prepareNotes(deck: DeckDefinition): PresenterNote[] {
  return deck.slides.map((slide) => ({
    script: slide.script ?? (slide.notes ? slide.notes.split(/\n\s*\n/) : []),
    references: slide.references ?? [],
    minutes: slide.minutes,
  }))
}

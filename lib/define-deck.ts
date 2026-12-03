import type { ComponentType } from "react"

export type WorkspaceView = "demo" | "docs" | "run"

type WorkspacePage = {
  title: string
  summary?: string
  anchors?: readonly { id: string; title: string }[]
  content: ComponentType<{ deck: WorkspaceDeck }>
}

export type SlideLayout = "standard" | "title" | "canvas"

type SlideDefinition = {
  id: string
  title: string
  content: ComponentType
  layout?: SlideLayout
  notes?: string
  group?: string
  source?: string
  script?: readonly string[]
  references?: readonly string[]
  minutes?: number
}

export type WorkspaceDeck = {
  id: string
  title: string
  slides: readonly Pick<SlideDefinition, "id" | "title" | "layout" | "group" | "minutes">[]
}

export type DeckDefinition = {
  id: string
  title: string
  shortTitle?: string
  subtitle?: string
  author?: string
  views?: Partial<Record<WorkspaceView, WorkspacePage>>
  slides: readonly SlideDefinition[]
}

export function defineDeck(deck: DeckDefinition): DeckDefinition {
  const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
  if (!slug.test(deck.id)) throw new Error("Use a lowercase, dash-separated deck ID.")

  const ids = new Set<string>()
  for (const slide of deck.slides) {
    if (!slug.test(slide.id)) throw new Error("Invalid slide ID: " + slide.id)
    if (ids.has(slide.id)) throw new Error("Duplicate slide ID: " + slide.id)
    ids.add(slide.id)
  }

  return deck
}

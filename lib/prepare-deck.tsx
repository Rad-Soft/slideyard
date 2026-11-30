import type { ReactNode } from "react"
import type { DeckDefinition, SlideLayout } from "./define-deck"

export type RenderedSlide = {
  id: string
  title: string
  content: ReactNode
  layout: SlideLayout
}

export function prepareDeck(deck: DeckDefinition): RenderedSlide[] {
  return deck.slides.map(({ id, title, content: Content, layout = "standard" }) => ({
    id,
    title,
    content: <Content />,
    layout,
  }))
}

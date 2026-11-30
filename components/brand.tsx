import { GalleryVerticalEnd } from "lucide-react"

export function Brand() {
  // A document navigation clears the deck hash and scroll position.
  // eslint-disable-next-line @next/next/no-html-link-for-pages
  return <a className="brand" href="/"><GalleryVerticalEnd size={23} aria-hidden />Slideyard</a>
}

export function EmptyDeck() {
  return (
    <main className="empty-deck">
      <GalleryVerticalEnd size={36} aria-hidden />
      <h1>No slides yet</h1>
      <p>Add your first Markdown, MDX, or React slide to <code>content/deck.ts</code>.</p>
    </main>
  )
}

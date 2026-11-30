import { GalleryVerticalEnd } from "lucide-react"
import Link from "next/link"

export function Brand() {
  return <Link className="brand" href="/"><GalleryVerticalEnd size={23} aria-hidden />Slideyard</Link>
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

import Image from "next/image"

export function Brand({ showMark = false }: { showMark?: boolean }) {
  // A document navigation clears the deck hash and scroll position.
  // eslint-disable-next-line @next/next/no-html-link-for-pages
  return <a className="brand" href="/">
    {showMark && <picture className="brand-symbol">
      <source media="(prefers-color-scheme: dark)" srcSet="/brand/slideyard-mark-dark.svg" />
      <Image src="/brand/slideyard-mark.svg" width={30} height={30} alt="" loading="eager" />
    </picture>}
    <picture>
      <source media="(prefers-color-scheme: dark)" srcSet="/brand/slideyard-wordmark-dark.svg" />
      <Image className="brand-wordmark" src="/brand/slideyard-wordmark.svg" width={124} height={28} alt="Slideyard" loading="eager" />
    </picture>
  </a>
}

export function EmptyDeck({ inline = false }: { inline?: boolean }) {
  const Container = inline ? "section" : "main"
  return (
    <Container className="empty-deck">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcSet="/brand/slideyard-mark-dark.svg" />
        <Image src="/brand/slideyard-mark.svg" width={42} height={42} alt="" loading="eager" />
      </picture>
      <h1>No slides yet</h1>
      <p>Add your first Markdown, MDX, or React slide to <code>content/deck.ts</code>.</p>
    </Container>
  )
}

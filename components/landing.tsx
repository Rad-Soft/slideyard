import { ArrowRight, ArrowUpRight, Code2, PanelsTopLeft, Presentation, Terminal } from "lucide-react"
import Link from "next/link"
import { Brand } from "./brand"

const repo = "https://github.com/Rad-Soft/slideyard"

const features = [
  {
    title: "Write in the format you like",
    body: "Use Markdown for a quick draft, MDX for rich content, and React when a slide needs to do something.",
    Icon: Code2,
  },
  {
    title: "Give the deck your own look",
    body: "Start with three layouts and light and dark themes. Edit the CSS or build a slide from scratch.",
    Icon: PanelsTopLeft,
  },
  {
    title: "Share it or take it live",
    body: "Send a link to the scrollable deck, or open a synced audience window while you follow your notes and timer.",
    Icon: Presentation,
  },
]

export function Landing() {
  return (
    <div className="landing">
      <header className="landing-header landing-shell">
        <Brand />
        <nav className="landing-nav" aria-label="Main navigation">
          <a href="#quickstart">Quick start</a>
          <a href={repo}>GitHub <ArrowUpRight size={15} aria-hidden /></a>
        </nav>
      </header>

      <main>
        <section className="landing-hero landing-shell" aria-labelledby="hero-heading">
          <div className="landing-intro">
            <h1 id="hero-heading">Slides you can<br className="hero-break" /> make your own.</h1>
            <p>Slideyard is an open-source framework for interactive web presentations. Mix Markdown, MDX, and React in the same deck.</p>
            <div className="landing-actions">
              <a className="landing-button landing-button-primary" href={repo + "/generate"}>
                Use the template <ArrowRight size={18} aria-hidden />
              </a>
              <Link className="landing-button landing-button-secondary" href="/deck">Open the deck</Link>
            </div>
          </div>

          <div className="slide-art" aria-hidden="true">
            <div className="art-sheet art-sheet-back"><div className="art-grid" /></div>
            <div className="art-sheet art-sheet-middle"><div className="art-bands" /></div>
            <div className="art-sheet art-sheet-front">
              <div className="art-print"><i /><i /><i /><i /></div>
              <div className="art-rule" />
            </div>
          </div>
        </section>

        <section className="landing-features landing-shell" aria-label="Features">
          {features.map(({ title, body, Icon }) => (
            <article className="landing-feature" key={title}>
              <Icon size={24} strokeWidth={1.65} aria-hidden />
              <h2>{title}</h2>
              <p>{body}</p>
            </article>
          ))}
        </section>

        <section id="quickstart" className="landing-quickstart landing-shell" aria-labelledby="quickstart-heading">
          <div>
            <h2 id="quickstart-heading">Start with a clean deck.</h2>
            <p>Create a repo from the template, clone it, then run these commands. Add your slides in <code>content/deck.ts</code>.</p>
            <a className="landing-text-link" href={repo + "#start-a-deck"}>Read the authoring guide <ArrowRight size={17} aria-hidden /></a>
          </div>
          <div className="landing-terminal">
            <div><Terminal size={18} aria-hidden />Terminal</div>
            <pre><code>bun install --frozen-lockfile{"\n"}bun run dev</code></pre>
          </div>
        </section>
      </main>

      <footer className="landing-footer landing-shell">
        <Brand />
        <nav aria-label="Footer">
          <a href={repo + "/blob/main/docs/brand-guidelines.md"}>Brand assets</a>
          <a href={repo + "/blob/main/LICENSE"}>MIT license</a>
        </nav>
      </footer>
    </div>
  )
}

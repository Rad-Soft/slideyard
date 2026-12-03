import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ArrowRight, ArrowUpRight, Code2, Link2, Presentation } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { demoDeck } from "../content/demo/deck"
import { prepareDeck } from "../lib/prepare-deck"
import { Brand } from "./brand"
import { SlideFrame } from "./slide-frame"
import { SourceLab } from "./source-lab"
import "./landing.css"

const repo = "https://github.com/Rad-Soft/slideyard"
const slideFormats = [
  { name: "markdown", label: "Markdown" },
  { name: "mdx", label: "MDX" },
  { name: "react", label: "React" },
] as const
type Technology = typeof slideFormats[number]["name"] | "bun" | "github"

function TechnologyLogo({ name, size = 22 }: { name: Technology; size?: number }) {
  return (
    <Image
      className={name === "bun" ? "technology-logo" : "technology-logo technology-logo-mono"}
      src={"/technology/" + name + ".svg"}
      width={size}
      height={size}
      alt=""
    />
  )
}
const examples = [
  { id: "outline", label: "Markdown", file: "outline.md" },
  { id: "rehearsal", label: "MDX", file: "rehearsal.mdx" },
  { id: "checklist", label: "React", file: "checklist.tsx" },
]

const workflow = [
  {
    title: "Write the deck",
    body: "Put Markdown, MDX, or React files in the content folder. Set slide order, layouts, and speaker notes in one file.",
    Icon: Code2,
  },
  {
    title: "Run the talk",
    body: "Present fullscreen or open a separate audience window. Follow your notes, next-slide preview, and timer on your own screen.",
    Icon: Presentation,
  },
  {
    title: "Share the slides",
    body: "Give people a link they can scroll through at their own pace. Link directly to a slide and keep interactive components usable.",
    Icon: Link2,
  },
]

function ProductScreenshot({ view, alt, eager = false }: { view: "reader" | "presenter"; alt: string; eager?: boolean }) {
  return (
    <picture className="product-screenshot">
      <source media="(prefers-color-scheme: dark)" srcSet={"/product/" + view + "-dark.webp"} />
      <Image
        unoptimized
        src={"/product/" + view + "-light.webp"}
        width={1200}
        height={780}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
      />
    </picture>
  )
}

export async function Landing() {
  const slides = prepareDeck(demoDeck)
  const sourceExamples = await Promise.all(examples.map(async (example) => {
    const slide = slides.find((item) => item.id === example.id)
    if (!slide) throw new Error("Missing demo slide: " + example.id)
    return {
      ...example,
      source: (await readFile(join(process.cwd(), "content", "demo", example.file), "utf8")).trimEnd(),
      slide: <SlideFrame slide={slide} />,
    }
  }))

  return (
    <div className="landing">
      <header className="landing-header landing-shell">
        <Brand showMark />
        <nav className="landing-nav" aria-label="Main navigation">
          <a href="#workflow">How it works</a>
          <a href="#source">Code</a>
          <a href="#quickstart">Quick start</a>
          <a href={repo}><TechnologyLogo name="github" size={17} />GitHub</a>
        </nav>
      </header>

      <main>
        <section className="landing-hero landing-shell" aria-labelledby="hero-heading">
          <div className="landing-intro">
            <h1 id="hero-heading">Slides you can make your own.</h1>
            <p>Build interactive web presentations from source files. Present them live, then share the same deck as a link.</p>
            <ul className="landing-technologies" role="list" aria-label="Slide formats">
              {slideFormats.map(({ name, label }) => (
                <li key={name}><TechnologyLogo name={name} />{label}</li>
              ))}
            </ul>
            <div className="landing-actions">
              <a className="landing-button landing-button-primary" href={repo + "/generate"}>
                Use the template <ArrowRight size={18} aria-hidden />
              </a>
              <Link className="landing-button landing-button-secondary" href="/demo">Try the live demo</Link>
            </div>
          </div>

          <figure className="landing-hero-product">
            <div className="hero-screenshot">
              <ProductScreenshot view="reader" alt="Slideyard workspace with the grouped slide outline and the presentation cover." eager />
            </div>
          </figure>
        </section>

        <section id="workflow" className="landing-section landing-shell" aria-labelledby="workflow-heading">
          <div className="landing-section-heading">
            <h2 id="workflow-heading">From first draft to audience link</h2>
            <p>Author once. Read, present, and share from the same project.</p>
          </div>
          <ol className="landing-workflow">
            {workflow.map(({ title, body, Icon }) => (
              <li key={title}>
                <Icon size={23} strokeWidth={1.65} aria-hidden />
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="source" className="landing-section landing-shell" aria-labelledby="source-heading">
          <div className="landing-section-heading">
            <h2 id="source-heading">The source and the slide</h2>
            <p>Switch tabs to see the files behind the demo deck. Try checking off an item in the React slide.</p>
          </div>
          <SourceLab examples={sourceExamples} />
        </section>

        <section className="landing-section landing-shell landing-presenting" aria-labelledby="presenting-heading">
          <div className="landing-section-heading">
            <h2 id="presenting-heading">Keep your notes off the shared screen</h2>
            <p>Open Presenter, then choose Open audience. Share just the audience window and keep your notes, timer, and next slide in front of you.</p>
            <p className="landing-note">The windows sync in the same browser profile. Protect the presenter route before publishing confidential notes.</p>
            <Link className="landing-text-link" href="/demo/presenter#rehearsal">Try presenter view <ArrowUpRight size={17} aria-hidden /></Link>
          </div>
          <figure className="landing-product-shot">
            <ProductScreenshot view="presenter" alt="Presenter view showing the current and next slides, speaker notes, timer, and Open audience button." />
          </figure>
        </section>

        <section id="quickstart" className="landing-section landing-shell landing-quickstart" aria-labelledby="quickstart-heading">
          <div className="landing-section-heading">
            <h2 id="quickstart-heading">Make your first deck</h2>
            <p>Create a repo from the GitHub template, clone it, and run these commands. Add your slides to <code>content/deck.ts</code>. You can edit the theme in <code>app/globals.css</code>.</p>
            <a className="landing-text-link" href={repo + "#start-a-deck"}>Read the authoring guide <ArrowRight size={17} aria-hidden /></a>
          </div>
          <div className="landing-terminal">
            <div><TechnologyLogo name="bun" />Bun</div>
            <pre><code>bun install --frozen-lockfile{"\n"}bun run dev</code></pre>
          </div>
        </section>
      </main>

      <footer className="landing-footer landing-shell">
        <Brand />
        <nav aria-label="Footer">
          <a href={repo + "/blob/main/docs/dependency-upgrades.md"}>Dependency updates</a>
          <a href={repo + "/blob/main/docs/brand-guidelines.md"}>Brand assets</a>
          <a href={repo + "/blob/main/LICENSE"}>MIT license</a>
        </nav>
      </footer>
    </div>
  )
}

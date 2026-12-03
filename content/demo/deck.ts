import { defineDeck } from "../../lib/define-deck"
import Checklist from "./checklist"
import Cover from "./cover"
import Guide from "./guide.mdx"
import Outline from "./outline.md"
import Rehearsal from "./rehearsal.mdx"
import RunReport from "./run-report"
import Walkthrough from "./walkthrough"
import { walkthroughSteps } from "./walkthrough-steps"

export const demoDeck = defineDeck({
  id: "slideyard-demo",
  title: "From draft to first talk",
  shortTitle: "Slideyard demo",
  subtitle: "Presentation workspace",
  author: "Slideyard",
  views: {
    demo: { title: "Presentation walkthrough", summary: "Follow the deck from source files to the audience link.", content: Walkthrough, anchors: walkthroughSteps },
    docs: {
      title: "Authoring the deck",
      summary: "The configuration, slide canvas, notes, and supporting views used in this presentation.",
      content: Guide,
      anchors: [
        { id: "deck-config", title: "Define the deck" },
        { id: "slide-canvas", title: "Build on the canvas" },
        { id: "speaker-notes", title: "Write speaker notes" },
        { id: "workspace-views", title: "Add supporting views" },
      ],
    },
    run: {
      title: "Deck outputs",
      summary: "Inspect the build manifest and export the slide list.",
      content: RunReport,
      anchors: [{ id: "summary", title: "Built deck summary" }, { id: "manifest", title: "Slide manifest" }],
    },
  },
  slides: [
    {
      id: "cover",
      title: "From draft to first talk",
      group: "Opening",
      layout: "canvas",
      content: Cover,
      script: [
        "I’ll show what a presentation looks like as a workspace. The same deck can be read on the web, presented fullscreen, or handed to someone as a link.",
        "The outline follows the slides as you scroll. Demo, Docs, and Run hold the supporting material for the talk.",
        "We'll start with the source files, then rehearse in the presenter console and try a slide that responds to input.",
      ],
      references: ["The slide canvas is 1280 by 720.", "Presenter and audience windows sync within the same browser profile."],
      minutes: 1,
    },
    {
      id: "outline",
      title: "Writing the deck",
      group: "Authoring",
      source: "outline.md",
      content: Outline,
      script: ["Introduce the three slide formats. The audience can open the same deck at their own pace.", "Markdown is enough for the outline. The next slide pulls a reusable React block into MDX."],
      references: ["Set slide order and IDs in content/deck.ts."],
      minutes: 1,
    },
    {
      id: "rehearsal",
      title: "Before you go live",
      group: "Presenting",
      source: "rehearsal.mdx",
      content: Rehearsal,
      script: ["Point out the rehearsal cue on the current slide. Then open the audience window on the screen you intend to share.", "Keep this script on your own screen. Use the slide picker or the arrow keys and watch the audience window follow."],
      references: ["Start the timer with T. Reset it with R.", "Keep confidential scripts behind your own access controls."],
      minutes: 1.5,
    },
    {
      id: "checklist",
      title: "Ready to present?",
      group: "Presenting",
      source: "checklist.tsx",
      content: Checklist,
      script: ["Click a checklist item in the audience window. The change happens on the same React slide the reader can interact with later."],
      references: ["React components can handle their own keyboard shortcuts with data-slideyard-keys."],
      minutes: 0.5,
    },
  ],
})

import { defineDeck } from "../../lib/define-deck"
import Checklist from "./checklist"
import Outline from "./outline.md"
import Rehearsal from "./rehearsal.mdx"

export const demoDeck = defineDeck({
  id: "slideyard-demo",
  title: "Slideyard demo deck",
  slides: [
    {
      id: "outline",
      title: "From draft to first talk",
      content: Outline,
      notes: "Introduce the three slide formats. The audience can open the same deck at their own pace.",
    },
    {
      id: "rehearsal",
      title: "Before you go live",
      content: Rehearsal,
      notes: "Point out the callout on the current slide. Open the audience window on the screen you intend to share. Keep this notes window on your own screen.",
    },
    {
      id: "checklist",
      title: "Ready to present?",
      content: Checklist,
      notes: "Click a checklist item in the audience window to show that React slides can respond to input.",
    },
  ],
})

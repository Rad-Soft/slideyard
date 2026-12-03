export const walkthroughSteps = [
  { id: "write", title: "Write", text: "Add a slide component to content/deck.ts and put it in the order you intend to present.", slide: "outline", action: "Open the outline slide" },
  { id: "present", title: "Present", text: "Open the presenter view to read your script, jump to a slide, and launch the audience window.", slide: "rehearsal", action: "Open the presenter view" },
  { id: "share", title: "Share", text: "Use the slide link to send readers straight to the point you want them to explore.", slide: "checklist", action: "Open the interactive slide" },
] as const

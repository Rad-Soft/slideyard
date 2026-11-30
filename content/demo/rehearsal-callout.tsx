import type { ReactNode } from "react"

export default function RehearsalCallout({ children }: { children: ReactNode }) {
  return <aside className="demo-callout"><strong>Rehearsal cue</strong><p>{children}</p></aside>
}

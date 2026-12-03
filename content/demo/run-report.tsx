import { Download } from "lucide-react"
import type { WorkspaceDeck } from "../../lib/define-deck"

export default function RunReport({ deck }: { deck: WorkspaceDeck }) {
  const slides = deck.slides.map(({ id, title, layout, group, minutes }) => ({
    id, title, layout: layout ?? "standard", group, minutes,
  }))
  const groups = new Set(slides.flatMap((slide) => slide.group ? [slide.group] : []))
  const planned = slides.reduce((sum, slide) => sum + (slide.minutes ?? 0), 0)
  const report = { id: deck.id, title: deck.title, slides }
  const download = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2))

  return (
    <>
      <section id="summary" className="workspace-panel run-summary">
        <h2>Built deck summary</h2>
        <p>Computed from the same configuration the reader and presenter use.</p>
        <dl>
          <div><dt>Slides</dt><dd>{slides.length}</dd></div>
          <div><dt>Groups</dt><dd>{groups.size}</dd></div>
          <div><dt>Planned minutes</dt><dd>{planned}</dd></div>
        </dl>
      </section>
      <section id="manifest" className="workspace-panel">
        <div className="run-manifest-header"><h2>Slide manifest</h2><a className="workspace-action" href={download} download={deck.id + ".json"}><Download size={16} aria-hidden />Download JSON</a></div>
        <div className="run-table-scroll">
          <table>
            <thead><tr><th scope="col">Slide</th><th scope="col">Group</th><th scope="col">Layout</th><th scope="col">Minutes</th></tr></thead>
            <tbody>{slides.map((slide) => (
              <tr key={slide.id}><th scope="row">{slide.title}</th><td>{slide.group ?? "—"}</td><td>{slide.layout}</td><td>{slide.minutes ?? "—"}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </>
  )
}

import { ArrowDown, Check, Code2, MonitorPlay, Share2 } from "lucide-react"
import { SlideCover } from "../../components/slide-cover"

const steps = [
  { title: "Write the deck", detail: "Markdown, MDX, and React", Icon: Code2 },
  { title: "Present the story", detail: "Script and audience window", Icon: MonitorPlay },
  { title: "Share the result", detail: "A reader link and slide anchors", Icon: Share2 },
]

export default function Cover() {
  return (
    <SlideCover
      label="Slideyard authoring guide"
      title="From draft to first talk"
      description="Build a web presentation from source files, rehearse it with a presenter view, and share the same deck afterward."
      byline="Slideyard"
    >
      <div className="demo-cover-sheet">
        <header><h3>Presentation workflow</h3><span>3 steps</span></header>
        <ol>
          {steps.map(({ title, detail, Icon }, index) => (
            <li key={title}>
              <Icon size={26} aria-hidden />
              <div><strong>{title}</strong><p>{detail}</p></div>
              {index < steps.length - 1 ? <ArrowDown size={19} aria-hidden /> : <Check size={21} aria-hidden />}
            </li>
          ))}
        </ol>
      </div>
    </SlideCover>
  )
}

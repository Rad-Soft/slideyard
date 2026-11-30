"use client"

import { ArrowUpRight, Clipboard } from "lucide-react"
import Link from "next/link"
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"

export type SourceExample = {
  id: string
  label: string
  file: string
  source: string
  slide: ReactNode
}

export function SourceLab({ examples }: { examples: SourceExample[] }) {
  const labId = useId()
  const [active, setActive] = useState(0)
  const [copyStatus, setCopyStatus] = useState<{ id: string; message: string } | null>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  function choose(index: number) {
    setActive(index)
    setCopyStatus(null)
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = examples.length - 1
    const next = {
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    choose(next)
    tabs.current[next]?.focus()
  }

  async function copy(example: SourceExample) {
    try {
      await navigator.clipboard.writeText(example.source)
      setCopyStatus({ id: example.id, message: "Code copied." })
    } catch {
      setCopyStatus({ id: example.id, message: "Select the source text to copy it." })
    }
  }

  return (
    <div className="source-lab">
      <div className="source-lab-tabs" role="tablist" aria-label="Slide authoring formats">
        {examples.map((example, index) => (
          <button
            key={example.id}
            ref={(node) => { tabs.current[index] = node }}
            id={labId + "-tab-" + index}
            type="button"
            role="tab"
            aria-controls={labId + "-panel-" + index}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => choose(index)}
            onKeyDown={(event) => navigate(event, index)}
          >
            {example.label}
          </button>
        ))}
      </div>

      {examples.map((example, index) => (
        <div
          key={example.id}
          id={labId + "-panel-" + index}
          role="tabpanel"
          aria-labelledby={labId + "-tab-" + index}
          className="source-lab-panel"
          hidden={index !== active}
        >
          <div className="source-lab-code">
            <div className="source-lab-toolbar">
              <code>{example.file}</code>
              <div className="source-lab-copy">
                <span role="status">{copyStatus?.id === example.id ? copyStatus.message : ""}</span>
                <button type="button" onClick={() => void copy(example)}><Clipboard size={15} aria-hidden />Copy</button>
              </div>
            </div>
            <pre tabIndex={0} aria-label={example.label + " source code"}><code>{example.source}</code></pre>
          </div>
          <div className="source-lab-preview">
            <div className="source-lab-toolbar">
              <span>Live slide</span>
              <Link href={"/demo#" + example.id}>Open in deck <ArrowUpRight size={15} aria-hidden /></Link>
            </div>
            <div className="source-lab-frame">{example.slide}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

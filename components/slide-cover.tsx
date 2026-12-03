import type { ReactNode } from "react"

export function SlideCover({ label, title, description, byline, children }: {
  label?: string
  title: string
  description: string
  byline?: string
  children?: ReactNode
}) {
  return (
    <div className="slide-cover">
      <div className="slide-cover-copy">
        {label && <p className="slide-cover-label">{label}</p>}
        <h2>{title}</h2>
        <p>{description}</p>
        {byline && <p className="slide-cover-byline">{byline}</p>}
      </div>
      {children && <div className="slide-cover-figure">{children}</div>}
    </div>
  )
}

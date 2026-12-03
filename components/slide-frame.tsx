import type { RenderedSlide } from "../lib/prepare-deck"

export function SlideFrame({ slide, fixed = false }: { slide: RenderedSlide; fixed?: boolean }) {
  if (!fixed) return <div className={"slide slide--" + slide.layout}>{slide.content}</div>

  const framed = slide.layout !== "canvas"
  const footer = framed && (slide.author || slide.source || slide.group)
  return (
    <div className="slide-viewport">
      <article className={"slide-paper slide-paper--" + slide.layout}>
        <div className="slide-paper-body">
          {framed && slide.group && <p className="slide-paper-group">{slide.group}</p>}
          {slide.content}
        </div>
        {footer && (
          <footer className="slide-paper-foot">
            <span>{slide.source}</span>
            <span>{slide.author && <span>{slide.author}</span>}<span>{slide.position}</span></span>
          </footer>
        )}
      </article>
    </div>
  )
}

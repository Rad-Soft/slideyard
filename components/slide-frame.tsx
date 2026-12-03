"use client"

import { useLayoutEffect, useRef, useState } from "react"
import type { RenderedSlide } from "../lib/prepare-deck"

const canvasWidth = 1280

export function SlideFrame({ slide, fixed = false }: { slide: RenderedSlide; fixed?: boolean }) {
  const frame = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)

  useLayoutEffect(() => {
    const element = frame.current
    if (!fixed || !element) return
    const resize = () => setScale(element.clientWidth / canvasWidth)
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [fixed])

  if (!fixed) return <div className={"slide slide--" + slide.layout}>{slide.content}</div>

  const framed = slide.layout !== "canvas"
  const footer = framed && (slide.author || slide.source || slide.group)
  return (
    <div className="slide-viewport" ref={frame}>
      <article
        className={"slide-paper slide-paper--" + slide.layout}
        style={{ transform: "scale(" + scale + ")", visibility: scale ? "visible" : "hidden" }}
      >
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

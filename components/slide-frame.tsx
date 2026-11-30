import type { RenderedSlide } from "../lib/prepare-deck"

export function SlideFrame({ slide }: { slide: RenderedSlide }) {
  return <div className={"slide slide--" + slide.layout}>{slide.content}</div>
}

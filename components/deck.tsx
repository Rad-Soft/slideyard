"use client"

import { ArrowLeft, ArrowRight, Maximize, Play, Presentation, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react"
import { getLocation, ignoreShortcut, openChannel, parseLocation, subscribeToLocation, updateSlide } from "../lib/presentation"
import type { RenderedSlide } from "../lib/prepare-deck"
import { Brand, EmptyDeck } from "./brand"
import { SlideFrame } from "./slide-frame"

function serverLocation() {
  return ""
}

export function Deck({ id, title, slides }: { id: string; title: string; slides: RenderedSlide[] }) {
  const location = useSyncExternalStore(subscribeToLocation, getLocation, serverLocation)
  const { slide, audience, session } = parseLocation(location)
  const [localStage, setLocalStage] = useState(false)
  const stage = localStage || audience
  const index = Math.max(0, slides.findIndex((item) => item.id === slide))
  const current = slides[index]
  const frame = useRef<HTMLElement>(null)
  const presentButton = useRef<HTMLButtonElement>(null)
  const channel = useRef<BroadcastChannel | null>(null)

  const receiveSlide = useEffectEvent((id: unknown) => {
    if (typeof id === "string" && slides.some((item) => item.id === id)) updateSlide(id)
  })

  useEffect(() => {
    if (!audience) return
    const connection = openChannel(id, session)
    if (!connection) return
    channel.current = connection
    connection.onmessage = (event) => {
      if (event.data?.type === "show") receiveSlide(event.data.slide)
    }
    connection.postMessage({ type: "ready" })
    return () => {
      channel.current = null
      connection.close()
    }
  }, [audience, id, session])

  useEffect(() => {
    if (stage) frame.current?.focus()
  }, [stage])

  function go(next: number) {
    const target = slides[next]
    if (!target) return
    updateSlide(target.id)
    channel.current?.postMessage({ type: "shown", slide: target.id })
  }

  function exit() {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    if (audience) {
      window.location.replace("/#" + current.id)
      return
    }
    setLocalStage(false)
    requestAnimationFrame(() => {
      document.getElementById(current.id)?.scrollIntoView({ block: "center" })
      presentButton.current?.focus({ preventScroll: true })
    })
  }

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (!current || event.defaultPrevented) return
    if (stage && event.key === "Escape" && !document.fullscreenElement) {
      event.preventDefault()
      exit()
      return
    }
    if (ignoreShortcut(event)) return
    if (!stage && event.key.toLowerCase() === "p") {
      event.preventDefault()
      setLocalStage(true)
      return
    }
    if (!stage) return

    const move = {
      ArrowRight: index + 1, ArrowDown: index + 1, PageDown: index + 1, " ": index + 1,
      ArrowLeft: index - 1, ArrowUp: index - 1, PageUp: index - 1,
      Home: 0, End: slides.length - 1,
    }[event.key]
    if (move !== undefined) {
      event.preventDefault()
      go(move)
    }
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKey(event)
    window.addEventListener("keydown", listener)
    return () => window.removeEventListener("keydown", listener)
  }, [])

  if (stage && current) {
    return (
      <main className="audience" ref={frame} tabIndex={-1} aria-label="Audience view">
        <div className="audience-frame"><SlideFrame key={current.id} slide={current} /></div>
        <div className="audience-controls" aria-label="Presentation controls">
          <button className="icon-button" aria-label="Previous slide" disabled={index === 0} onClick={() => go(index - 1)}>
            <ArrowLeft size={18} aria-hidden />
          </button>
          <output aria-live="polite" aria-label="Slide position">{index + 1} / {slides.length}</output>
          <button className="icon-button" aria-label="Next slide" disabled={index === slides.length - 1} onClick={() => go(index + 1)}>
            <ArrowRight size={18} aria-hidden />
          </button>
          <button className="icon-button" aria-label="Toggle fullscreen" onClick={() => {
            const action = document.fullscreenElement ? document.exitFullscreen() : frame.current?.requestFullscreen?.()
            void action?.catch(() => {})
          }}>
            <Maximize size={17} aria-hidden />
          </button>
          <button className="icon-button" aria-label="Exit presentation" onClick={exit}><X size={18} aria-hidden /></button>
        </div>
      </main>
    )
  }

  return (
    <>
      <header className="topbar">
        <Brand />
        <nav className="actions" aria-label="Deck actions">
          <Link className="control" prefetch={false} href={"/presenter" + (current ? "#" + current.id : "")}>
            <Presentation size={17} aria-hidden />Presenter
          </Link>
          <button ref={presentButton} className="control primary" disabled={!current} onClick={() => setLocalStage(true)}>
            <Play size={16} aria-hidden />Present
          </button>
        </nav>
      </header>
      {!current ? <EmptyDeck /> : (
        <div className="deck-shell">
          <aside className="deck-outline">
            <nav aria-label="Slides">
              <ol>
                {slides.map((item, position) => (
                  <li key={item.id}>
                    <a href={"#" + item.id} aria-current={position === index ? "location" : undefined}>
                      <span>{String(position + 1).padStart(2, "0")}</span>{item.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
          <main className="slide-list">
            <h1>{title}</h1>
            {slides.map((item) => (
              <section className="reader-slide" key={item.id} id={item.id} aria-label={item.title}>
                <SlideFrame slide={item} />
              </section>
            ))}
          </main>
        </div>
      )}
    </>
  )
}

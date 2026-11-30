"use client"

import { ArrowLeft, ArrowRight, Maximize, Play, Presentation, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { defaultDeckRoutes, type DeckRoutes } from "../lib/deck-routes"
import { getLocation, getServerLocation, getSlidePosition, ignoreShortcut, openChannel, parseLocation, subscribeToLocation, updateSlide } from "../lib/presentation"
import type { RenderedSlide } from "../lib/prepare-deck"
import { Brand, EmptyDeck } from "./brand"
import { SlideFrame } from "./slide-frame"

export function Deck({ id, title, slides, audience = false, routes = defaultDeckRoutes }: {
  id: string
  title: string
  slides: RenderedSlide[]
  audience?: boolean
  routes?: DeckRoutes
}) {
  const location = useSyncExternalStore(subscribeToLocation, getLocation, getServerLocation)
  const { slide, session } = parseLocation(location ?? "")
  const ready = location !== null
  const [localStage, setLocalStage] = useState(false)
  const stage = localStage || audience
  const index = Math.max(0, slides.findIndex((item) => item.id === slide))
  const current = slides[index]
  const reader = useRef<HTMLDivElement>(null)
  const header = useRef<HTMLElement>(null)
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
    if (stage && ready) frame.current?.focus()
  }, [stage, ready])

  useLayoutEffect(() => {
    const container = reader.current
    const bar = header.current
    if (stage || !container || !bar) return

    const updateOffset = () => container.style.setProperty("--deck-header-offset", bar.offsetHeight + "px")

    updateOffset()
    const observer = new ResizeObserver(updateOffset)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [stage])

  function go(next: number) {
    const target = slides[next]
    if (!target) return
    if (channel.current) {
      channel.current.postMessage({ type: "request", slide: target.id })
      return
    }
    updateSlide(target.id)
  }

  function exit() {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    if (audience) {
      window.location.replace(routes.reader + "#" + current.id)
      return
    }
    setLocalStage(false)
    requestAnimationFrame(() => {
      document.getElementById(current.id)?.scrollIntoView({ block: "center" })
      presentButton.current?.focus({ preventScroll: true })
    })
  }

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (!current || ignoreShortcut(event)) return
    if (stage && event.key === "Escape" && !document.fullscreenElement) {
      event.preventDefault()
      exit()
      return
    }
    if (!stage && event.key.toLowerCase() === "p") {
      event.preventDefault()
      setLocalStage(true)
      return
    }
    if (!stage) return

    const move = getSlidePosition(event.key, index, slides.length)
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

  if (audience && !ready) return <main className="audience" aria-label="Audience view" aria-busy="true" />

  if (audience && !current) return <main className="audience" aria-label="Audience view"><p>No slides to present.</p></main>

  if (stage && current) {
    return (
      <main className="audience" ref={frame} tabIndex={-1} aria-label="Audience view">
        <div key={current.id} className="audience-frame"><SlideFrame slide={current} /></div>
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
    <div className="deck-reader" ref={reader}>
      <header className="topbar" ref={header}>
        <Brand />
        <nav className="actions" aria-label="Deck actions">
          <Link className="control" prefetch={false} href={routes.presenter + (current ? "#" + current.id : "")}>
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
            <h1 className="deck-title">{title}</h1>
            {slides.map((item) => (
              <section className="reader-slide" key={item.id} id={item.id} aria-label={item.title}>
                <SlideFrame slide={item} />
              </section>
            ))}
          </main>
        </div>
      )}
    </div>
  )
}

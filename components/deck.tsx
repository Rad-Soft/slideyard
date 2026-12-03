"use client"

import { ArrowLeft, ArrowRight, Maximize, Play, NotebookText, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { defaultDeckRoutes, type DeckRoutes } from "../lib/deck-routes"
import { getLocation, getServerLocation, getSlidePosition, ignoreShortcut, openChannel, parseLocation, subscribeToLocation, updateSlide } from "../lib/presentation"
import type { RenderedSlide, WorkspaceTab } from "../lib/prepare-deck"
import { useWorkspaceTheme } from "../lib/workspace-theme"
import { EmptyDeck } from "./brand"
import { Button } from "./ui/button"
import { SlideFrame } from "./slide-frame"
import { WorkspaceShell } from "./workspace-shell"

export function Deck({ id, title, slides, audience = false, routes = defaultDeckRoutes, workspace }: {
  id: string
  title: string
  slides: RenderedSlide[]
  audience?: boolean
  routes?: DeckRoutes
  workspace?: { shortTitle: string; subtitle?: string; tabs: WorkspaceTab[] }
}) {
  const location = useSyncExternalStore(subscribeToLocation, getLocation, getServerLocation)
  const theme = useWorkspaceTheme()
  const { slide, session } = parseLocation(location ?? "")
  const ready = location !== null
  const [localStage, setLocalStage] = useState(false)
  const [visible, setVisible] = useState<number | null>(null)
  const [showControls, setShowControls] = useState(true)
  const stage = localStage || audience
  const selected = Math.max(0, slides.findIndex((item) => item.id === slide))
  const index = stage ? selected : visible ?? selected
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

  useEffect(() => {
    if (stage || !slides.length) return
    const sections = slides.map(({ id }) => document.getElementById(id))
    let pending = 0
    const track = () => {
      cancelAnimationFrame(pending)
      pending = requestAnimationFrame(() => {
        const { scrollHeight, clientHeight, scrollTop } = document.documentElement
        if (scrollHeight > clientHeight && scrollHeight - scrollTop - clientHeight <= 2) {
          setVisible(slides.length - 1)
          return
        }
        const threshold = Math.max(window.innerHeight * 0.42, (header.current?.offsetHeight ?? 0) + 32)
        let next = 0
        for (const [position, section] of sections.entries()) {
          if (section && section.getBoundingClientRect().top <= threshold) next = position
        }
        setVisible(next)
      })
    }
    window.addEventListener("scroll", track, { passive: true })
    return () => {
      window.removeEventListener("scroll", track)
      cancelAnimationFrame(pending)
    }
  }, [stage, slides])

  useEffect(() => {
    if (!stage) return
    let timer: number
    const wake = () => {
      setShowControls(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setShowControls(false), 2600)
    }
    const initial = requestAnimationFrame(wake)
    window.addEventListener("pointermove", wake)
    window.addEventListener("pointerdown", wake)
    window.addEventListener("keydown", wake)
    return () => {
      cancelAnimationFrame(initial)
      window.clearTimeout(timer)
      window.removeEventListener("pointermove", wake)
      window.removeEventListener("pointerdown", wake)
      window.removeEventListener("keydown", wake)
    }
  }, [stage])

  function start() {
    if (!current) return
    updateSlide(current.id)
    setLocalStage(true)
  }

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
    setVisible(selected)
    setLocalStage(false)
    requestAnimationFrame(() => {
      document.getElementById(current.id)?.scrollIntoView({ block: "center" })
      presentButton.current?.focus({ preventScroll: true })
    })
  }

  function fullscreen() {
    const action = document.fullscreenElement ? document.exitFullscreen() : frame.current?.requestFullscreen?.()
    void action?.catch(() => {})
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
      start()
      return
    }
    if (!stage) return
    if (event.key.toLowerCase() === "f") {
      event.preventDefault()
      fullscreen()
      return
    }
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
      <main className="presentation-surface audience deck-stage" data-deck-theme={theme} ref={frame} tabIndex={-1} aria-label="Audience view">
        <div key={current.id} className="deck-stage-frame"><SlideFrame slide={current} fixed /></div>
        <div className="deck-stage-controls" data-visible={showControls} aria-label="Presentation controls">
          <Button className="icon-button" aria-label="Previous slide" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={17} aria-hidden /></Button>
          <output aria-live="polite" aria-label="Slide position">{index + 1} / {slides.length}</output>
          <Button className="icon-button" aria-label="Next slide" disabled={index === slides.length - 1} onClick={() => go(index + 1)}><ArrowRight size={17} aria-hidden /></Button>
          <Button className="icon-button" aria-label="Toggle fullscreen" onClick={fullscreen}><Maximize size={17} aria-hidden /></Button>
          <Button className="icon-button" aria-label="Exit presentation" onClick={exit}><X size={17} aria-hidden /></Button>
        </div>
        <div className="deck-stage-progress" aria-hidden><span style={{ width: ((index + 1) / slides.length) * 100 + "%" }} /></div>
      </main>
    )
  }

  const tabs = workspace?.tabs ?? [{ id: "slides" as const, href: routes.reader, label: "Slides" }]
  const outline = current && (
    <nav aria-label="Slides">
      <ol className="workspace-slide-list" role="list">
        {slides.map((item, position) => (
          <li key={item.id}>
            {item.group && (position === 0 || item.group !== slides[position - 1].group) && <p className="workspace-group">{item.group}</p>}
            <a href={"#" + item.id} aria-current={position === index ? "location" : undefined} onClick={() => setVisible(position)}>
              <span>{String(position + 1).padStart(2, "0")}</span>{item.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
  const actions = current && (
    <>
      <Button className="workspace-action workspace-action-primary" type="button" onClick={start}>
        <Play size={15} fill="currentColor" aria-hidden />Present from slide {index + 1}<kbd>P</kbd>
      </Button>
      <Link className="workspace-action" prefetch={false} href={routes.presenter + "#" + current.id}><NotebookText size={16} aria-hidden />Presenter view, with notes</Link>
    </>
  )
  return (
    <div className="deck-reader" ref={reader}>
      <WorkspaceShell title={workspace?.shortTitle ?? title} subtitle={workspace?.subtitle} tabs={tabs} active="slides" outline={outline} actions={actions} headerRef={header}>
        {!current ? <EmptyDeck inline /> : (
          <div className="workspace-reader">
            <header className="workspace-reader-title">
              <div>
                <h1>{title}</h1>
                <p>{slides.length} {slides.length === 1 ? "slide" : "slides"}. Press P to present, arrow keys to move, and Esc to leave.</p>
              </div>
              <Button ref={presentButton} className="workspace-action workspace-action-primary" type="button" onClick={start}><Maximize size={16} aria-hidden />Present</Button>
            </header>
            <div className="workspace-paper-stack">
              {slides.map((item, position) => (
                <section className="workspace-paper" key={item.id} id={item.id} aria-label={item.title} data-current={position === index}>
                  <SlideFrame slide={item} fixed />
                </section>
              ))}
            </div>
          </div>
        )}
      </WorkspaceShell>
    </div>
  )
}

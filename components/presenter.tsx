"use client"

import { ArrowLeft, ArrowRight, ExternalLink, Pause, Play, RotateCcw } from "lucide-react"
import Link from "next/link"
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react"
import { defaultDeckRoutes, type DeckRoutes } from "../lib/deck-routes"
import { getLocation, getServerLocation, getSlidePosition, getPresenterSession, ignoreShortcut, openChannel, parseLocation, savePresenterSession, subscribeToLocation, updateSlide } from "../lib/presentation"
import type { RenderedSlide } from "../lib/prepare-deck"
import { Brand, EmptyDeck } from "./brand"
import { SlideFrame } from "./slide-frame"

function formatTime(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000)
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
}

export function Presenter({ id, title, slides, notes, routes = defaultDeckRoutes }: {
  id: string
  title: string
  slides: RenderedSlide[]
  notes: string[]
  routes?: DeckRoutes
}) {
  const location = useSyncExternalStore(subscribeToLocation, getLocation, getServerLocation)
  const index = Math.max(0, slides.findIndex((slide) => slide.id === parseLocation(location ?? "").slide))
  const current = slides[index]
  const next = slides[index + 1]
  const [elapsed, setElapsed] = useState(0)
  const [started, setStarted] = useState<number | null>(null)
  const [session, setSession] = useState(() => getPresenterSession(id))
  const channel = useRef<BroadcastChannel | null>(null)

  const onAudienceMessage = useEffectEvent((connection: BroadcastChannel, event: MessageEvent) => {
    if (event.data?.type === "ready") {
      const active = slides.find((slide) => slide.id === parseLocation(getLocation()).slide) ?? slides[0]
      if (active) connection.postMessage({ type: "show", slide: active.id })
    } else if (event.data?.type === "request" && slides.some((slide) => slide.id === event.data.slide)) {
      updateSlide(event.data.slide)
    }
  })

  useEffect(() => {
    const connection = openChannel(id, session)
    if (!connection) return
    channel.current = connection
    connection.onmessage = (event) => onAudienceMessage(connection, event)
    return () => {
      channel.current = null
      connection.close()
    }
  }, [id, session])

  useEffect(() => {
    if (current && location !== null) channel.current?.postMessage({ type: "show", slide: current.id })
  }, [current, location, session])

  useEffect(() => {
    if (started === null) return
    const timer = window.setInterval(() => setElapsed(Date.now() - started), 200)
    return () => window.clearInterval(timer)
  }, [started])

  function toggleTimer() {
    if (started === null) {
      setStarted(Date.now() - elapsed)
    } else {
      setElapsed(Date.now() - started)
      setStarted(null)
    }
  }

  function go(position: number) {
    const target = slides[position]
    if (!target) return
    updateSlide(target.id)
  }

  function openAudience() {
    const newSession = session || crypto.randomUUID()
    savePresenterSession(id, newSession)
    setSession(newSession)
    const href = routes.audience + "?session=" + newSession + "#" + current.id
    window.open(href, "_blank", "noopener")
  }

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (!current || ignoreShortcut(event)) return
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

  return (
    <>
      <header className="topbar">
        <Brand />
        <nav className="actions" aria-label="Presenter actions">
          <Link className="control" href={current ? routes.reader + "#" + current.id : "/deck"}>
            <ArrowLeft size={17} aria-hidden />Back to deck
          </Link>
          <button className="control primary" disabled={!current} onClick={openAudience}>
            <ExternalLink size={17} aria-hidden />Open audience
          </button>
        </nav>
      </header>
      {!current ? <EmptyDeck /> : (
        <main className="presenter">
          <div className="presenter-heading">
            <div><p>{title}</p><h1>Presenter view</h1></div>
            <div className="timer" aria-label="Timer">
              <span role="timer">{formatTime(elapsed)}</span>
              <button className="icon-button" aria-label={started === null ? "Start timer" : "Pause timer"} onClick={toggleTimer}>
                {started === null ? <Play size={17} aria-hidden /> : <Pause size={17} aria-hidden />}
              </button>
              <button className="icon-button" aria-label="Reset timer" onClick={() => { setStarted(null); setElapsed(0) }}>
                <RotateCcw size={17} aria-hidden />
              </button>
            </div>
          </div>
          <div className="presenter-grid">
            <div className="presenter-previews">
              <section aria-label="Current slide">
                <h2>Current slide</h2>
                <div className="preview" inert><SlideFrame key={current.id} slide={current} /></div>
              </section>
              {next && <section aria-label="Next slide">
                <h2>Next slide</h2>
                <div className="preview" inert><SlideFrame key={next.id} slide={next} /></div>
              </section>}
            </div>
            <section className="notes" aria-labelledby="notes-heading">
              <div className="notes-toolbar">
                <h2 id="notes-heading">Speaker notes</h2>
                <div className="actions">
                  <button className="icon-button" aria-label="Previous slide" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={18} aria-hidden /></button>
                  <button className="icon-button" aria-label="Next slide" disabled={!next} onClick={() => go(index + 1)}><ArrowRight size={18} aria-hidden /></button>
                </div>
              </div>
              <select aria-label="Jump to slide" value={index} onChange={(event) => go(Number(event.target.value))}>
                {slides.map((slide, position) => <option key={slide.id} value={position}>{position + 1}. {slide.title}</option>)}
              </select>
              <p className="notes-copy">{notes[index] || "No notes for this slide."}</p>
            </section>
          </div>
        </main>
      )}
    </>
  )
}

"use client"

import { ArrowLeft, ArrowRight, ChevronDown, ExternalLink, Pause, Play, RotateCcw } from "lucide-react"
import Link from "next/link"
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react"
import { defaultDeckRoutes, type DeckRoutes } from "../lib/deck-routes"
import { getLocation, getServerLocation, getSlidePosition, getPresenterSession, ignoreShortcut, openChannel, parseLocation, savePresenterSession, subscribeToLocation, updateSlide } from "../lib/presentation"
import type { PresenterNote, RenderedSlide } from "../lib/prepare-deck"
import { useWorkspaceTheme } from "../lib/workspace-theme"
import { EmptyDeck } from "./brand"
import { Button } from "./ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { SlideFrame } from "./slide-frame"

function formatTime(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000)
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
}

export function Presenter({ id, title, slides, notes, routes = defaultDeckRoutes }: {
  id: string
  title: string
  slides: RenderedSlide[]
  notes: PresenterNote[]
  routes?: DeckRoutes
}) {
  const location = useSyncExternalStore(subscribeToLocation, getLocation, getServerLocation)
  const index = Math.max(0, slides.findIndex((slide) => slide.id === parseLocation(location ?? "").slide))
  const current = slides[index]
  const note = notes[index]
  const theme = useWorkspaceTheme()
  const [mode, setMode] = useState<"script" | "references">("script")
  const [textSize, setTextSize] = useState(25)
  const [showNext, setShowNext] = useState(false)
  const planned = notes.reduce((sum, item) => sum + (item.minutes ?? 0), 0)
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

  function resetTimer() {
    setStarted(null)
    setElapsed(0)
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
    if (event.key.toLowerCase() === "t") {
      toggleTimer()
      return
    }
    if (event.key.toLowerCase() === "r") {
      resetTimer()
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

  if (!current) return <EmptyDeck />

  return (
    <div className="presentation-surface presenter-console" data-deck-theme={theme}>
      <header className="console-header">
        <div className="console-heading"><h1>Presenter view</h1><p>{title} · Slide {index + 1} of {slides.length}</p></div>
        <Select value={String(index)} onValueChange={(value) => go(Number(value))}>
          <SelectTrigger className="console-slide-select" aria-label="Jump to slide"><SelectValue /></SelectTrigger>
          <SelectContent position="popper" className="presentation-surface console-slide-options">
            {slides.map((slide, position) => <SelectItem key={slide.id} value={String(position)}>{position + 1} · {slide.title}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="console-tools">
          <div className="console-time" aria-label="Timer">
            <span role="timer">{formatTime(elapsed)}</span>
            {planned > 0 && <small>Planned {formatTime(planned * 60_000)}</small>}
          </div>
          <Button className="icon-button" aria-label={started === null ? "Start timer" : "Pause timer"} onClick={toggleTimer}>
            {started === null ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
          </Button>
          <Button className="icon-button" aria-label="Reset timer" onClick={resetTimer}><RotateCcw size={16} aria-hidden /></Button>
          <Button className="control console-open" onClick={openAudience}><ExternalLink size={16} aria-hidden />Open audience window</Button>
        </div>
      </header>

      <div className="console-grid">
        <aside className="console-previews" aria-label="Slide previews">
          <section aria-label="Current slide">
            <h2>Current slide</h2>
            <div inert><SlideFrame key={current.id} slide={current} fixed /></div>
          </section>
          {next && <section aria-label="Next slide">
            <Button className="console-preview-toggle" type="button" aria-expanded={showNext} aria-controls="console-next" onClick={() => setShowNext(!showNext)}>
              {showNext ? "Hide next slide" : "Show next slide"}<ChevronDown size={14} aria-hidden />
            </Button>
            <div id="console-next" hidden={!showNext} inert>{showNext && <SlideFrame key={next.id} slide={next} fixed />}</div>
          </section>}
        </aside>
        <main className="console-script">
          <div className="console-script-tools">
            <div role="group" aria-label="Reading view">
              <Button type="button" aria-pressed={mode === "script"} onClick={() => setMode("script")}>Speaking script</Button>
              <Button type="button" aria-pressed={mode === "references"} onClick={() => setMode("references")}>Reference notes</Button>
            </div>
            <div role="group" aria-label="Reading text size">
              <Button type="button" aria-label="Smaller text" disabled={textSize <= 18} onClick={() => setTextSize((value) => Math.max(18, value - 2))}>A−</Button>
              <output>{textSize}</output>
              <Button type="button" aria-label="Larger text" disabled={textSize >= 36} onClick={() => setTextSize((value) => Math.min(36, value + 2))}>A+</Button>
            </div>
          </div>
          <div key={current.id + mode} className="console-script-copy" aria-label={mode === "script" ? "Speaking script text" : "Reference notes text"} tabIndex={0}>
            <div className="console-script-caption"><h2>{current.title}</h2>{note?.minutes !== undefined && <span>{note.minutes} min</span>}</div>
            <div className="console-words" style={{ fontSize: textSize + "px" }}>
              {mode === "script"
                ? (note?.script.length ? note.script.map((line, index) => <p key={index}>{line}</p>) : <p>No speaking script for this slide.</p>)
                : (note?.references.length ? <ul>{note.references.map((line, index) => <li key={index}>{line}</li>)}</ul> : <p>No reference notes for this slide.</p>)}
            </div>
          </div>
          <nav className="console-slide-navigation" aria-label="Slide navigation">
            <Button className="control" aria-label="Previous slide" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={16} aria-hidden />Previous</Button>
            <span>{index + 1} / {slides.length}</span>
            <Button className="control" aria-label="Next slide" disabled={!next} onClick={() => go(index + 1)}>Next<ArrowRight size={16} aria-hidden /></Button>
          </nav>
        </main>
      </div>
      <footer className="console-footer"><Link href={routes.reader + "#" + current.id}>Back to deck</Link><span>Arrow keys move slides. T starts or pauses the timer. R resets it.</span></footer>
    </div>
  )
}

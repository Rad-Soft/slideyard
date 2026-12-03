"use client"

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react"
import Link from "next/link"
import { useEffect, useState, useSyncExternalStore } from "react"
import { Button } from "../../components/ui/button"
import { getLocation, getServerLocation, parseLocation, subscribeToLocation, updateSlide } from "../../lib/presentation"
import { walkthroughSteps } from "./walkthrough-steps"

export default function Walkthrough() {
  const location = useSyncExternalStore(subscribeToLocation, getLocation, getServerLocation)
  const position = Math.max(0, walkthroughSteps.findIndex((step) => step.id === parseLocation(location ?? "").slide))
  const step = walkthroughSteps[position]
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      const next = walkthroughSteps[position + 1]
      if (next) updateSlide(next.id)
      else setPlaying(false)
    }, 4200)
    return () => window.clearTimeout(timer)
  }, [playing, position])

  function togglePlayback() {
    if (!playing && position === walkthroughSteps.length - 1) updateSlide(walkthroughSteps[0].id)
    setPlaying(!playing)
  }

  return (
    <div className="workspace-panel walkthrough" aria-label="Presentation workflow player">
      <div className="walkthrough-bar" aria-label="Walkthrough progress">
        {walkthroughSteps.map((item, index) => (
          <Button key={item.id} variant="ghost" type="button" aria-current={index === position ? "step" : undefined} onClick={() => updateSlide(item.id)}>
            <span>{index + 1}</span>{item.title}
          </Button>
        ))}
      </div>
      <div className="walkthrough-stage" key={step.id} aria-live={playing ? "off" : "polite"}>
        <h2>{step.title}</h2><p>{step.text}</p>
        <Link className="workspace-action" href={(step.id === "present" ? "/demo/presenter#" : "/demo#") + step.slide}>{step.action}<ArrowRight size={16} aria-hidden /></Link>
      </div>
      <div className="walkthrough-controls">
        <Button variant="outline" type="button" disabled={position === 0} onClick={() => updateSlide(walkthroughSteps[position - 1].id)} aria-label="Previous step"><ArrowLeft size={16} aria-hidden /></Button>
        <Button type="button" onClick={togglePlayback}>{playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{playing ? "Pause walkthrough" : "Play walkthrough"}</Button>
        <Button variant="outline" type="button" disabled={position === walkthroughSteps.length - 1} onClick={() => updateSlide(walkthroughSteps[position + 1].id)} aria-label="Next step"><ArrowRight size={16} aria-hidden /></Button>
        <span>{position + 1} / {walkthroughSteps.length}</span>
      </div>
    </div>
  )
}

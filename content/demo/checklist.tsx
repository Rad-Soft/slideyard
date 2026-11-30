"use client"

import { useState } from "react"

const tasks = ["Write the slides", "Rehearse the talk", "Share the deck"]

export default function Checklist() {
  const [done, setDone] = useState<string[]>([])

  return (
    <div className="demo-checklist">
      <h2>Ready to present?</h2>
      <p>Check off each step to track your progress.</p>
      <div className="demo-progress">
        <div
          className="demo-progress-track"
          role="progressbar"
          aria-label="Rehearsal progress"
          aria-valuemin={0}
          aria-valuemax={tasks.length}
          aria-valuenow={done.length}
        >
          <span style={{ width: `${(done.length / tasks.length) * 100}%` }} />
        </div>
        <output aria-live="polite">{done.length} of {tasks.length} complete</output>
      </div>
      {tasks.map((task) => (
        <label key={task}>
          <input
            type="checkbox"
            checked={done.includes(task)}
            onChange={(event) => {
              const checked = event.target.checked
              setDone((current) => checked ? [...current, task] : current.filter((item) => item !== task))
            }}
          />
          {task}
        </label>
      ))}
    </div>
  )
}

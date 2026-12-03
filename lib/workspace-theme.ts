import { useSyncExternalStore } from "react"

type Theme = "system" | "light" | "dark"

const key = "slideyard-theme"
const change = "slideyard-theme-change"
let selected: Theme = "system"

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener)
  window.addEventListener(change, listener)
  return () => {
    window.removeEventListener("storage", listener)
    window.removeEventListener(change, listener)
  }
}

function read(): Theme {
  try {
    const value = localStorage.getItem(key)
    return value === "light" || value === "dark" ? value : "system"
  } catch {
    return selected
  }
}

function server(): Theme { return "system" }

export function useWorkspaceTheme() {
  return useSyncExternalStore(subscribe, read, server)
}

export function setWorkspaceTheme(theme: Theme) {
  selected = theme
  try {
    localStorage.setItem(key, theme)
  } catch {
    // The current tab can still switch themes.
  }
  window.dispatchEvent(new Event(change))
}

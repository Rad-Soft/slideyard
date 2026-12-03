const locationEvent = "slideyard-location"
const sessionId = /^[a-f0-9-]{36}$/

export function subscribeToLocation(callback: () => void) {
  window.addEventListener("hashchange", callback)
  window.addEventListener("popstate", callback)
  window.addEventListener(locationEvent, callback)
  return () => {
    window.removeEventListener("hashchange", callback)
    window.removeEventListener("popstate", callback)
    window.removeEventListener(locationEvent, callback)
  }
}

export function getServerLocation() {
  return null
}

export function getLocation() {
  return window.location.search + window.location.hash
}

export function updateSlide(id: string) {
  const url = new URL(window.location.href)
  if (url.hash === "#" + id) return
  url.hash = id
  window.history.replaceState(null, "", url)
  window.dispatchEvent(new Event(locationEvent))
}

export function parseLocation(location: string) {
  const [query, slide = ""] = location.split("#", 2)
  const params = new URLSearchParams(query)
  const session = params.get("session") ?? ""
  return { slide, session: sessionId.test(session) ? session : "" }
}

export function openChannel(deck: string, session: string) {
  if (!session || typeof BroadcastChannel === "undefined") return null
  return new BroadcastChannel("slideyard:" + deck + ":" + session)
}

export function getPresenterSession(deck: string) {
  if (typeof window === "undefined") return ""
  try {
    const stored = window.sessionStorage.getItem("slideyard:" + deck) ?? ""
    return sessionId.test(stored) ? stored : ""
  } catch {
    return ""
  }
}

export function savePresenterSession(deck: string, session: string) {
  try {
    window.sessionStorage.setItem("slideyard:" + deck, session)
  } catch {
    // The active connection still works when storage is blocked.
  }
}

export function ignoreShortcut(event: KeyboardEvent) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return true
  const target = event.target
  if (!(target instanceof Element)) return false
  if (target.closest("[contenteditable], [data-slideyard-keys]")) return true
  if (event.key === "Escape" && target.matches('input[type="checkbox"], input[type="radio"]')) return false
  return !!target.closest("input, select, textarea, [role=combobox], [role=listbox], [role=option]") ||
    (event.key === " " && !!target.closest("a, button, summary, [role=button]"))
}

const forwardKeys = ["ArrowRight", "ArrowDown", "PageDown", " "]
const backwardKeys = ["ArrowLeft", "ArrowUp", "PageUp"]

export function getSlidePosition(key: string, index: number, count: number) {
  if (forwardKeys.includes(key)) return index + 1
  if (backwardKeys.includes(key)) return index - 1
  if (key === "Home") return 0
  if (key === "End") return count - 1
}

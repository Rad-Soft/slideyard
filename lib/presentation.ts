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
  return { slide, audience: params.has("present"), session: sessionId.test(session) ? session : "" }
}

export function openChannel(deck: string, session: string) {
  if (!session || typeof BroadcastChannel === "undefined") return null
  return new BroadcastChannel("slideyard:" + deck + ":" + session)
}

export function ignoreShortcut(event: KeyboardEvent) {
  return event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
    (event.target instanceof Element &&
      !!event.target.closest("a, button, input, select, textarea, summary, [contenteditable], [data-slideyard-keys]"))
}

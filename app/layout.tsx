import "@fontsource-variable/source-serif-4"
import "@fontsource-variable/ibm-plex-sans"
import type { Metadata } from "next"
import type { ReactNode } from "react"
import "@fontsource-variable/atkinson-hyperlegible-next"
import "@fontsource-variable/bricolage-grotesque"
import "@fontsource/ibm-plex-mono/latin-400.css"
import "./globals.css"
import "../components/workspace.css"

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/brand/slideyard-mark.svg", type: "image/svg+xml" },
      { url: "/brand/slideyard-mark-dark.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
    ],
  },
  title: { default: "Slideyard", template: "%s · Slideyard" },
  description: "An open-source framework for interactive presentations.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}

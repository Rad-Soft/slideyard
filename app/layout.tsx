import type { Metadata } from "next"
import type { ReactNode } from "react"
import "@fontsource-variable/atkinson-hyperlegible-next"
import "./globals.css"

export const metadata: Metadata = {
  title: { default: "Slideyard", template: "%s · Slideyard" },
  description: "An open-source framework for interactive presentations.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}

"use client"

import { Menu, Monitor, Moon, Sun, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { getLocation, getServerLocation, parseLocation, subscribeToLocation } from "../lib/presentation"
import type { WorkspaceTab } from "../lib/prepare-deck"
import { Button } from "./ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet"
import { setWorkspaceTheme, useWorkspaceTheme } from "../lib/workspace-theme"

const themeOptions = [
  { value: "system", label: "System theme", Icon: Monitor },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
] as const

function WorkspaceName({ title, subtitle, href }: { title: string; subtitle?: string; href: string }) {
  return (
    <Link href={href} className="workspace-name">
      <Image src="/brand/slideyard-mark.svg" alt="" height={32} width={32} />
      <span><strong>{title}</strong>{subtitle && <small>{subtitle}</small>}</span>
    </Link>
  )
}

export function WorkspaceOutlineLinks({ label, links }: { label: string; links: readonly { id: string; title: string }[] }) {
  const location = useSyncExternalStore(subscribeToLocation, getLocation, getServerLocation)
  const selected = parseLocation(location ?? "").slide
  return (
    <nav aria-label={label}>
      <ol className="workspace-slide-list" role="list">
        {links.map((item, index) => (
          <li key={item.id}>
            <a href={"#" + item.id} aria-current={selected === item.id ? "location" : undefined}><span>{String(index + 1).padStart(2, "0")}</span>{item.title}</a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function WorkspaceShell({ title, subtitle, tabs, active, outline, actions, children, headerRef }: {
  title: string
  subtitle?: string
  tabs: WorkspaceTab[]
  active: string
  outline?: ReactNode
  actions?: ReactNode
  children: ReactNode
  headerRef?: React.Ref<HTMLElement>
}) {
  const theme = useWorkspaceTheme()
  const [open, setOpen] = useState(false)
  const home = tabs[0]?.href ?? "/deck"
  const close = () => setOpen(false)
  const sidebarOutline = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const scroller = sidebarOutline.current
    const activeLink = scroller?.querySelector<HTMLElement>('[aria-current="location"]')
    if (!scroller || !activeLink) return
    const clip = scroller.getBoundingClientRect()
    const link = activeLink.getBoundingClientRect()
    if (link.top < clip.top || link.bottom > clip.bottom) {
      scroller.scrollTop += link.top - clip.top - scroller.clientHeight / 3
    }
  }, [outline])

  function sidebar(desktop = false) {
    return (
      <>
        <div className="workspace-identity"><WorkspaceName title={title} subtitle={subtitle} href={home} /></div>
        <nav aria-label="Workspace sections" className="workspace-tabs">
          {tabs.map((tab) => (
            <Link key={tab.id} href={tab.href} onClick={close} aria-current={active === tab.id ? "page" : undefined}>{tab.label}</Link>
          ))}
        </nav>
        <div className="workspace-outline" ref={desktop ? sidebarOutline : undefined} onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a[href]")) close()
        }}>{outline}</div>
        <div className="workspace-sidebar-foot">
          <div className="workspace-theme">
            <span>Theme</span>
            <div role="group" aria-label="Theme">
              {themeOptions.map(({ value, label, Icon }) => (
                <Button type="button" variant="ghost" size="icon-sm" key={value} aria-label={label} aria-pressed={theme === value} onClick={() => setWorkspaceTheme(value)}>
                  <Icon size={14} aria-hidden />
                </Button>
              ))}
            </div>
          </div>
          <div className="workspace-sidebar-actions" onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("button, a[href]")) close()
          }}>{actions}</div>
        </div>
      </>
    )
  }

  return (
    <div className="presentation-surface workspace" data-deck-theme={theme}>
      <aside className="workspace-sidebar" aria-label="Presentation workspace">{sidebar(true)}</aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <header className="workspace-mobile-header" ref={headerRef}>
          <WorkspaceName title={title} href={home} />
          <SheetTrigger asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="Open navigation"><Menu size={22} aria-hidden /></Button>
          </SheetTrigger>
        </header>
        <SheetContent side="left" showCloseButton={false} aria-describedby={undefined} className="presentation-surface workspace-drawer" data-deck-theme={theme}>
          <SheetTitle className="sr-only">Presentation navigation</SheetTitle>
          <SheetClose asChild>
            <Button type="button" variant="ghost" size="icon" className="workspace-drawer-close" aria-label="Close navigation"><X size={19} aria-hidden /></Button>
          </SheetClose>
          {sidebar()}
        </SheetContent>
      </Sheet>
      <main className="workspace-body">{children}</main>
    </div>
  )
}

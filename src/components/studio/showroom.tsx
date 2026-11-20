"use client"

import Link from "next/link"
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react"

import { hostOf, type SiteCapture } from "@/lib/studio/captures"

export type ShowroomSite = {
  slug: string
  title: string
  category: string
  description: string
  tech: string[]
  liveUrl: string
  capture: SiteCapture
}

type Device = "desktop" | "mobile"

const narrowQuery = "(max-width: 720px)"
const subscribeNarrow = (cb: () => void) => {
  const m = window.matchMedia(narrowQuery)
  m.addEventListener("change", cb)
  return () => m.removeEventListener("change", cb)
}
/** Phone-sized screens start in the phone view until the visitor picks one. */
function useDevice() {
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(narrowQuery).matches, () => false)
  const [picked, setPicked] = useState<Device | null>(null)
  return [picked ?? (narrow ? "mobile" : "desktop"), setPicked] as const
}
const prefersMotion = () => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Scrollable browser window over a real full-page capture, with an idle auto-tour. */
export function SiteWindow({ site, device, onDevice, caseHref }: { site: ShowroomSite; device: Device; onDevice: (d: Device) => void; caseHref?: string }) {
  const viewport = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [touring, setTouring] = useState(true)
  const [visible, setVisible] = useState(false)
  const shot = site.capture[device]

  useEffect(() => {
    const el = viewport.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Slow tour down the page; any interaction hands control to the visitor.
  useEffect(() => {
    const el = viewport.current
    if (!el || !touring || !visible || !prefersMotion()) return
    let raf = 0
    let last = performance.now()
    let hold = 900
    let pos = el.scrollTop
    const step = (t: number) => {
      const dt = Math.min(64, t - last)
      last = t
      if (hold > 0) hold -= dt
      else {
        const max = el.scrollHeight - el.clientHeight
        pos += dt * 0.06
        if (pos >= max) {
          pos = max
          el.scrollTop = pos
          setTouring(false)
          return
        }
        el.scrollTop = pos
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    const stop = () => setTouring(false)
    const opts = { passive: true } as const
    el.addEventListener("wheel", stop, opts)
    el.addEventListener("touchstart", stop, opts)
    el.addEventListener("pointerdown", stop, opts)
    el.addEventListener("keydown", stop)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener("wheel", stop)
      el.removeEventListener("touchstart", stop)
      el.removeEventListener("pointerdown", stop)
      el.removeEventListener("keydown", stop)
    }
  }, [touring, visible, site.slug, device])

  const onScroll = useCallback(() => {
    const el = viewport.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    setProgress(max > 0 ? el.scrollTop / max : 0)
  }, [])

  const restart = () => {
    viewport.current?.scrollTo({ top: 0 })
    setTouring(true)
  }

  return (
    <div className="oz-window" data-device={device}>
      <div className="oz-window-bar">
        <span className="oz-window-dots" aria-hidden><i /><i /><i /></span>
        <a className="oz-window-address" href={site.liveUrl} target="_blank" rel="noreferrer">
          <svg aria-hidden width="10" height="12" viewBox="0 0 10 12"><path d="M2 5V3.5a3 3 0 0 1 6 0V5" fill="none" stroke="currentColor" strokeWidth="1.2" /><rect x=".6" y="5" width="8.8" height="6.4" rx="1.2" fill="currentColor" /></svg>
          <span>{hostOf(site.liveUrl)}</span>
          <span className="sr-only"> (opens the live site in a new tab)</span>
        </a>
        <div className="oz-window-devices" role="group" aria-label="Preview size">
          {(["desktop", "mobile"] as const).map((d) => (
            <button key={d} type="button" aria-pressed={device === d} onClick={() => onDevice(d)}>
              {d === "desktop" ? "Desktop" : "Phone"}
            </button>
          ))}
        </div>
      </div>
      <div className="oz-window-stage">
        <div
          ref={viewport}
          className="oz-window-viewport"
          onScroll={onScroll}
          tabIndex={0}
          role="region"
          aria-label={`${site.title} homepage, ${device === "desktop" ? "desktop" : "phone"} view. Scroll to browse.`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- tall same-origin capture; next/image would resample it */}
          <img key={shot.src} src={shot.src} width={shot.width} height={shot.height} alt={`Full homepage of ${site.title} as it appears on ${device === "desktop" ? "a desktop browser" : "a phone"}`} decoding="async" />
        </div>
        <span className="oz-window-progress" aria-hidden style={{ transform: `scaleY(${progress})` }} />
      </div>
      <div className="oz-window-foot">
        <span className="oz-label">{touring && visible && prefersMotion() ? "TOURING · SCROLL TO TAKE OVER" : "SCROLL INSIDE THE WINDOW"}</span>
        <div className="oz-window-actions">
          {!touring && <button type="button" className="oz-window-link" onClick={restart}>Replay tour ↺</button>}
          {caseHref && <Link className="oz-window-link" href={caseHref}>Case study →</Link>}
          <a className="oz-button oz-button-light oz-window-live" href={site.liveUrl} target="_blank" rel="noreferrer">
            Open live site <span aria-hidden>↗</span>
          </a>
        </div>
      </div>
    </div>
  )
}

/** Index of live client sites beside one large browser window. */
export function Showroom({ sites, caseBase = "/oz-studio/work" }: { sites: ShowroomSite[]; caseBase?: string }) {
  const [active, setActive] = useState(0)
  const [device, setDevice] = useDevice()
  const id = useId()
  const tabs = useRef<Array<HTMLButtonElement | null>>([])

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0
    if (!delta) return
    e.preventDefault()
    const next = (i + delta + sites.length) % sites.length
    setActive(next)
    tabs.current[next]?.focus()
  }

  const site = sites[active]
  if (!site) return null
  return (
    <div className="oz-showroom">
      <div className="oz-showroom-index" role="tablist" aria-label="Live websites" aria-orientation="vertical">
        {sites.map((s, i) => (
          <button
            key={s.slug}
            ref={(el) => { tabs.current[i] = el }}
            type="button"
            role="tab"
            id={`${id}-tab-${s.slug}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
            className="oz-showroom-tab"
          >
            <span className="oz-label">{String(i + 1).padStart(2, "0")}</span>
            <span className="oz-showroom-name">{s.title}</span>
            <span className="oz-label oz-showroom-host">{hostOf(s.liveUrl)}</span>
          </button>
        ))}
        <div className="oz-showroom-detail" aria-live="polite">
          <p>{site.description}</p>
          <span className="oz-label">{site.category.toUpperCase()} / {site.tech.slice(0, 4).join(" / ").toUpperCase()}</span>
        </div>
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${site.slug}`}>
        <SiteWindow key={`${site.slug}-${device}`} site={site} device={device} onDevice={setDevice} caseHref={`${caseBase}/${site.slug}`} />
      </div>
    </div>
  )
}


/** Case-study window: the desktop and phone homepages side by side, both scrollable. */
export function DualWindow({ site }: { site: ShowroomSite }) {
  return (
    <div className="oz-window">
      <div className="oz-window-bar">
        <span className="oz-window-dots" aria-hidden><i /><i /><i /></span>
        <a className="oz-window-address" href={site.liveUrl} target="_blank" rel="noreferrer">
          <span>{hostOf(site.liveUrl)}</span>
          <span className="sr-only"> (opens the live site in a new tab)</span>
        </a>
        <span className="oz-label">SCROLL INSIDE</span>
      </div>
      <div className="oz-dual">
        <div className="oz-window-viewport" tabIndex={0} role="region" aria-label={`${site.title} homepage, desktop view. Scroll to browse.`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- tall same-origin capture */}
          <img src={site.capture.desktop.src} width={site.capture.desktop.width} height={site.capture.desktop.height} alt={`Full desktop homepage of ${site.title}`} decoding="async" />
        </div>
        <div className="oz-dual-phone">
          <div className="oz-window-viewport" tabIndex={0} role="region" aria-label={`${site.title} homepage, phone view. Scroll to browse.`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- tall same-origin capture */}
            <img src={site.capture.mobile.src} width={site.capture.mobile.width} height={site.capture.mobile.height} alt={`Full phone homepage of ${site.title}`} decoding="async" />
          </div>
        </div>
      </div>
      <div className="oz-window-foot">
        <span className="oz-label">{site.tech.slice(0, 4).join(" / ").toUpperCase()}</span>
        <a className="oz-button oz-button-light oz-window-live" href={site.liveUrl} target="_blank" rel="noreferrer">Open live site <span aria-hidden>↗</span></a>
      </div>
    </div>
  )
}

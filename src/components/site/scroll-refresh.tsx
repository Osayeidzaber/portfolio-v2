"use client"

import { useEffect } from "react"

/**
 * Chapters stream in under separate Suspense boundaries and web fonts land late,
 * so ScrollTrigger positions computed at first mount go stale. Refresh once the
 * page settles. gsap loads lazily; if it never loaded there is nothing to refresh.
 */
export function ScrollRefresh() {
  useEffect(() => {
    let disposed = false
    let timer = 0
    const refresh = () => {
      if (disposed) return
      void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        if (!disposed) ScrollTrigger.refresh()
      })
    }
    const soon = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(refresh, 200)
    }
    document.fonts?.ready.then(soon)
    window.addEventListener("load", soon)
    if ("requestIdleCallback" in window) requestIdleCallback(refresh)
    return () => {
      disposed = true
      window.clearTimeout(timer)
      window.removeEventListener("load", soon)
    }
  }, [])
  return null
}

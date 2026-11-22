"use client"

import { useState } from "react"

/** The email address as a large link, with a copy control beside it. */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle")
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setState("done")
    } catch {
      setState("failed")
    }
    window.setTimeout(() => setState("idle"), 2400)
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a href={`mailto:${email}`} className="break-all text-[clamp(22px,2.4vw,32px)] font-semibold tracking-[-0.03em] underline decoration-edge decoration-1 underline-offset-[10px] transition-colors hover:decoration-paper">
        {email}
      </a>
      <button type="button" onClick={copy} className="pill pill-line min-h-11 px-4 text-sm">
        {state === "done" ? "Copied" : state === "failed" ? "Press Ctrl+C" : "Copy"}
      </button>
      <span className="sr-only" aria-live="polite">{state === "done" ? "Email address copied" : ""}</span>
    </div>
  )
}

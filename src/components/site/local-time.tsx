"use client"

import { useEffect, useState } from "react"

const ZONE = "Asia/Dhaka"

function read(now: Date) {
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now)
  const hour = Number(time.slice(0, 2))
  const note = hour >= 9 && hour < 19 ? "Working hours in Dhaka" : hour >= 19 && hour < 24 ? "Evening in Dhaka — replies tomorrow" : "Night in Dhaka — I’m asleep"
  return { time, hour, note }
}

/** A live Dhaka clock with an analogue dial. Renders a quiet placeholder until the client has a time. */
export function LocalTime() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  const t = now ? read(now) : null
  const [h, m, s] = t ? t.time.split(":").map(Number) : [0, 0, 0]
  const hourDeg = ((h % 12) + m / 60) * 30
  const minDeg = (m + s / 60) * 6
  const secDeg = s * 6

  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 64 64" className="size-16 shrink-0" aria-hidden>
        <circle cx="32" cy="32" r="30.5" fill="none" stroke="var(--edge)" />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="32" y1="5" x2="32" y2={i % 3 === 0 ? 10 : 8} stroke={i % 3 === 0 ? "var(--mist)" : "var(--edge)"} strokeWidth="1.2" transform={`rotate(${i * 30} 32 32)`} />
        ))}
        {t && (
          <>
            <line x1="32" y1="32" x2="32" y2="17" stroke="var(--paper)" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${hourDeg} 32 32)`} />
            <line x1="32" y1="32" x2="32" y2="10" stroke="var(--paper)" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${minDeg} 32 32)`} />
            <line x1="32" y1="36" x2="32" y2="9" stroke="var(--dust)" strokeWidth="0.8" transform={`rotate(${secDeg} 32 32)`} />
          </>
        )}
        <circle cx="32" cy="32" r="2" fill="var(--paper)" />
      </svg>
      <div>
        <p className="font-mono text-[28px] leading-none tracking-tight tabular-nums text-paper">
          {t ? t.time : "--:--:--"}
          <span className="ml-2 align-middle text-xs tracking-[0.14em] text-dust">GMT+6</span>
        </p>
        <p className="mt-2 text-sm text-mist" aria-live="off">{t ? t.note : "Dhaka, Bangladesh"}</p>
      </div>
    </div>
  )
}

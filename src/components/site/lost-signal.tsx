"use client"

import dynamic from "next/dynamic"
import { useSyncExternalStore } from "react"

import { useReducedMotion } from "@/lib/motion/hooks"

const FuzzyText = dynamic(() => import("@/components/FuzzyText"), { ssr: false })

/** The 404 numeral as a fuzzy, glitching signal. Static type for reduced motion and before hydration. */
export function LostSignal() {
  const reduced = useReducedMotion()
  const font = useSyncExternalStore(() => () => {}, () => getComputedStyle(document.body).fontFamily, () => "")
  const fallback = <span className="display block text-[clamp(120px,26vw,380px)] !leading-[0.8]">404</span>
  if (reduced || !font) return fallback
  return (
    <div className="-ml-[0.04em]" aria-hidden>
      <FuzzyText fontSize="clamp(120px, 26vw, 380px)" fontWeight={800} fontFamily={font} color="#f2f2f2" baseIntensity={0.12} hoverIntensity={0.55} glitchMode glitchInterval={2600} intro>
        404
      </FuzzyText>
    </div>
  )
}

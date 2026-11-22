"use client"

import { AnimatePresence, motion } from "motion/react"
import { startTransition, useActionState, useState, type FormEvent } from "react"

import { sendEnquiry } from "@/app/actions/enquiry"
import type { EnquiryState } from "@/lib/enquiry"
import { cn } from "@/lib/utils"

const NEEDS = ["Website", "Shopify store", "Dashboard / portal", "Redesign", "Freelance role", "Just saying hi"]
const TIMING = ["Not sure yet", "This month", "Next few months", "Flexible"]
const MAX = 4000

function Field({ label, error, children, hint }: { label: string; error?: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="group flex flex-col gap-3">
      <span className="folio flex justify-between gap-4 group-focus-within:!text-paper">
        <span>{label}</span>
        {hint}
      </span>
      {children}
      {error && <span className="text-sm text-paper">— {error}</span>}
    </label>
  )
}

const input =
  "w-full border-0 border-b border-edge bg-transparent pb-3 text-[clamp(20px,2.2vw,28px)] font-medium tracking-[-0.02em] text-paper outline-none transition-colors placeholder:text-dust/70 focus:border-paper focus-visible:outline-none aria-[invalid=true]:border-paper"

export function ContactForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(sendEnquiry, { status: "idle" })
  const [needs, setNeeds] = useState<string[]>([])
  const [timing, setTiming] = useState(TIMING[0])
  const [length, setLength] = useState(0)
  // Submit without the native form action so React doesn’t reset what was typed on a failed send.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    startTransition(() => action(data))
  }
  const fields = state.status === "error" ? state.fields ?? {} : {}

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state.status === "sent" ? (
        <motion.div
          key="sent"
          role="status"
          initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex min-h-[520px] flex-col justify-center gap-6 rounded-[var(--radius-media)] border border-rule bg-lift p-8 md:p-12"
        >
          <svg viewBox="0 0 48 48" className="size-12" fill="none" stroke="var(--paper)" strokeWidth="1.5" aria-hidden>
            <circle cx="24" cy="24" r="22.5" />
            <motion.path d="M15 24.5l6 6 12-13" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.6 }} />
          </svg>
          <h2 className="display text-[clamp(44px,6vw,84px)]">
            Thanks, <span className="aside">{state.name}.</span>
          </h2>
          <p className="max-w-[44ch] text-lg leading-relaxed text-mist">Your message is in my inbox. I read every one myself and reply by email from {email}.</p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          onSubmit={submit}
          noValidate
          exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-10"
        >
          <input type="hidden" name="source" value="portfolio" />
          <input type="hidden" name="timing" value={timing} />
          {needs.map((n) => <input key={n} type="hidden" name="needs" value={n} />)}
          <div aria-hidden className="absolute -left-[10000px] size-px overflow-hidden">
            <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>

          <fieldset className="flex flex-col gap-4">
            <legend className="folio mb-4">What brings you here?</legend>
            <div className="flex flex-wrap gap-2">
              {NEEDS.map((need) => {
                const on = needs.includes(need)
                return (
                  <button
                    key={need}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setNeeds((l) => (on ? l.filter((n) => n !== need) : [...l, need]))}
                    className={cn("pill min-h-11 border px-5 text-[15px] font-medium", on ? "border-paper bg-paper text-ink" : "border-edge text-mist hover:border-paper hover:text-paper")}
                  >
                    <span aria-hidden className={cn("inline-block transition-transform duration-300", on ? "rotate-45" : "")}>+</span>
                    {need}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="grid gap-10 md:grid-cols-2">
            <Field label="Your name" error={fields.name}>
              <input name="name" required maxLength={100} autoComplete="name" placeholder="Jane Rahman" aria-invalid={Boolean(fields.name)} className={input} />
            </Field>
            <Field label="Your email" error={fields.email}>
              <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="jane@company.com" aria-invalid={Boolean(fields.email)} className={input} />
            </Field>
          </div>

          <Field label="The idea" error={fields.message} hint={<span className="tabular-nums">{length} / {MAX}</span>}>
            <textarea
              name="message"
              required
              maxLength={MAX}
              rows={5}
              onChange={(e) => setLength(e.target.value.length)}
              placeholder="What should it do, who is it for, and where are you now?"
              aria-invalid={Boolean(fields.message)}
              className={cn(input, "resize-y text-[clamp(18px,1.8vw,22px)] leading-relaxed")}
            />
          </Field>

          <fieldset>
            <legend className="folio mb-4">Timing</legend>
            <div className="inline-flex flex-wrap gap-1 rounded-full border border-rule p-1">
              {TIMING.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={timing === t}
                  onClick={() => setTiming(t)}
                  className={cn("relative min-h-11 rounded-full px-4 text-sm font-medium transition-colors", timing === t ? "text-ink" : "text-mist hover:text-paper")}
                >
                  {timing === t && <motion.span layoutId="timing-pill" className="absolute inset-0 rounded-full bg-paper" transition={{ type: "spring", visualDuration: 0.35, bounce: 0 }} />}
                  <span className="relative">{t}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-rule pt-8">
            <button type="submit" disabled={pending} className="pill pill-solid group h-16 px-9 text-lg disabled:cursor-progress disabled:opacity-60">
              {pending ? "Sending…" : "Send message"}
              <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
            </button>
            <p className="text-sm text-mist">Goes straight to my inbox. No newsletter, no tracking.</p>
          </div>

          {state.status === "error" && <p role="alert" className="rounded-xl border border-edge px-5 py-4 text-paper">{state.message}</p>}
          {state.status === "fallback" && (
            <div role="status" className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-edge px-5 py-4">
              <p className="text-paper">{state.message}</p>
              <a href={state.mailto} className="pill pill-line">Open email draft ↗</a>
            </div>
          )}
        </motion.form>
      )}
    </AnimatePresence>
  )
}

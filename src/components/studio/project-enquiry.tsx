"use client"

import { startTransition, useActionState, useState, type FormEvent } from "react"

import { sendEnquiry } from "@/app/actions/enquiry"
import type { EnquiryState } from "@/lib/enquiry"

const NEEDS = ["A website", "A Shopify storefront", "A dashboard or tool", "A redesign", "Something else"]

export function ProjectEnquiry({ email }: { email: string }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(sendEnquiry, { status: "idle" })
  const [needs, setNeeds] = useState<string[]>([])
  const toggle = (need: string) => setNeeds((list) => (list.includes(need) ? list.filter((n) => n !== need) : [...list, need]))
  // Submit without the native form action so React doesn’t reset what was typed on a failed send.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    startTransition(() => action(data))
  }
  const fields = state.status === "error" ? state.fields ?? {} : {}

  return <details className="oz-enquiry" open><summary>Tell me about your project <span aria-hidden>+</span></summary><div className="oz-enquiry-content">
    <div><p className="oz-label">A FEW GOOD STARTING POINTS</p><h3>From a thought<br />to a <em>conversation.</em></h3><p>A short brief is plenty. It lands straight in my inbox, and I reply from {email}.</p></div>
    {state.status === "sent" ? (
      <div className="oz-enquiry-draft" role="status"><p className="oz-label">MESSAGE SENT</p><h3>Thanks, {state.name}.</h3><p>Your brief is in my inbox. I’ll reply by email.</p></div>
    ) : (
      <form className="oz-enquiry-form" onSubmit={submit} noValidate>
        <input type="hidden" name="source" value="studio" />
        {needs.map((n) => <input key={n} type="hidden" name="needs" value={n} />)}
        <div aria-hidden className="oz-hp"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <div className="oz-form-grid">
          <label>Your name<input name="name" required maxLength={100} autoComplete="name" aria-invalid={Boolean(fields.name)} />{fields.name && <small className="oz-field-error">{fields.name}</small>}</label>
          <label>Your email<input name="email" type="email" required maxLength={254} autoComplete="email" aria-invalid={Boolean(fields.email)} />{fields.email && <small className="oz-field-error">{fields.email}</small>}</label>
        </div>
        <div className="oz-form-grid"><fieldset className="oz-needs"><legend>What do you need?</legend><div>{NEEDS.map((need) => <button key={need} type="button" aria-pressed={needs.includes(need)} onClick={() => toggle(need)}>{need}</button>)}</div></fieldset><label>When are you thinking?<select name="timing"><option>Still exploring</option><option>Within a month</option><option>Within three months</option><option>Flexible</option></select></label></div>
        <label>A little about the idea<textarea name="message" required maxLength={4000} rows={4} placeholder="What should it do, who is it for, and what do you have in mind?" aria-invalid={Boolean(fields.message)} />{fields.message && <small className="oz-field-error">{fields.message}</small>}</label>
        <button className="oz-button oz-button-light" type="submit" disabled={pending}>{pending ? "Sending…" : "Send enquiry"} <span aria-hidden>↗</span></button>
        {state.status === "error" && <p role="alert">{state.message}</p>}
        {state.status === "fallback" && <div className="oz-enquiry-draft" role="status"><p>{state.message}</p><div className="oz-row-actions"><a className="oz-button oz-button-light" href={state.mailto}>Open email draft ↗</a></div></div>}
      </form>
    )}
  </div></details>
}

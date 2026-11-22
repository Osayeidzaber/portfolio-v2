import "server-only"

import { headers } from "next/headers"
import { z } from "zod"

import { rateLimit } from "@/lib/auth/rate-limit"
import { getContent } from "@/lib/content/read"

export type EnquiryState =
  | { status: "idle" }
  | { status: "sent"; name: string }
  | { status: "fallback"; mailto: string; message: string }
  | { status: "error"; message: string; fields?: Partial<Record<"name" | "email" | "message", string>> }

const schema = z.object({
  name: z.string().trim().min(1, "Tell me who you are.").max(100, "Keep the name under 100 characters."),
  email: z.string().trim().email("That email doesn’t look right. Check it so I can reply.").max(254),
  message: z.string().trim().min(10, "A sentence or two is plenty, but at least ten characters.").max(4000, "Keep it under 4,000 characters; we can go deeper over email."),
  needs: z.array(z.string().max(40)).max(6),
  timing: z.string().max(40),
  source: z.enum(["portfolio", "studio"]),
})

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

/** Validates an enquiry and delivers it through Resend; falls back to a prepared mailto when email isn't configured. */
export async function deliverEnquiry(form: FormData): Promise<EnquiryState> {
  // Honeypot: real people never see or fill this field. Pretend success.
  if (String(form.get("website") ?? "")) return { status: "sent", name: "there" }

  const parsed = schema.safeParse({
    name: form.get("name") ?? "",
    email: form.get("email") ?? "",
    message: form.get("message") ?? "",
    needs: form.getAll("needs").map(String),
    timing: String(form.get("timing") ?? "Not sure yet"),
    source: form.get("source") === "studio" ? "studio" : "portfolio",
  })
  if (!parsed.success) {
    const fields: Partial<Record<"name" | "email" | "message", string>> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]
      if ((key === "name" || key === "email" || key === "message") && !fields[key]) fields[key] = issue.message
    }
    return { status: "error", message: "A couple of fields need another look.", fields }
  }

  const h = await headers()
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local"
  const limit = rateLimit(`enquiry:${ip}`, { limit: 4, windowMs: 60 * 60 * 1000 })
  if (!limit.ok) return { status: "error", message: "You’ve sent a few already. Give it an hour, or email directly." }

  const { name, email, message, needs, timing, source } = parsed.data
  const { profile } = await getContent()
  const label = source === "studio" ? "OZ Studio" : "Portfolio"
  const subject = `${label} enquiry from ${name}${needs.length ? ` / ${needs.join(", ")}` : ""}`
  const text = `${message}\n\n—\nFrom: ${name} <${email}>\nInterested in: ${needs.join(", ") || "Not specified"}\nTiming: ${timing}\nVia: ${label} contact form`

  const key = process.env.RESEND_API_KEY
  const from = process.env.STUDIO_EMAIL_FROM
  if (!key || !from || !profile.email) {
    return {
      status: "fallback",
      message: "The form can’t send on its own right now, so I’ve prepared the email for you.",
      mailto: `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`,
    }
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `${label} <${from}>`,
        to: [profile.email],
        reply_to: email,
        subject,
        text,
        html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#111"><p style="white-space:pre-wrap">${escape(message)}</p><hr style="border:0;border-top:1px solid #ddd"/><p style="color:#555;font-size:13px">From: ${escape(name)} &lt;${escape(email)}&gt;<br/>Interested in: ${escape(needs.join(", ") || "Not specified")}<br/>Timing: ${escape(timing)}<br/>Via: ${label} contact form</p></div>`,
      }),
    })
    if (!response.ok) throw new Error(String(response.status))
  } catch {
    return {
      status: "fallback",
      message: "Sending didn’t go through on my side. Your message is safe — open it as an email instead.",
      mailto: `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`,
    }
  }
  return { status: "sent", name: name.split(" ")[0] }
}

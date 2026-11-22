import type { Metadata } from "next"

import AnimatedContent from "@/components/AnimatedContent"
import LetterSwapForward from "@/components/fancy/text/letter-swap-forward-anim"
import { ContactForm } from "@/components/site/contact-form"
import { CopyEmail } from "@/components/site/copy-email"
import { LocalTime } from "@/components/site/local-time"
import { getContent } from "@/lib/content/read"
import { studioUrl } from "@/lib/env"

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a conversation with Osayeed Zaber — websites, Shopify storefronts, dashboards, or a role.",
  alternates: { canonical: "/contact" },
}

export default async function ContactPage() {
  const { profile, contact } = await getContent()
  const [first, ...rest] = contact.heading.split(" ")
  const links = [...profile.socials, ...(profile.resume ? [{ label: "Résumé (PDF)", url: profile.resume }] : [])]
  const available = profile.availability.status !== "unavailable"

  return (
    <div className="gutter relative isolate pb-24 pt-32 md:pt-40">
      {/* Concentric rule rings echo the footer; pure line, no tone. */}
      <div aria-hidden className="pointer-events-none absolute -left-80 top-10 -z-10 size-[760px] rounded-full border border-rule before:absolute before:inset-20 before:rounded-full before:border before:border-rule after:absolute after:inset-40 after:rounded-full after:border after:border-rule" />

      <header className="flex flex-col gap-8 border-b border-rule pb-14">
        <div className="folio flex flex-wrap justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className={available ? "relative flex size-2" : "size-2 rounded-full border border-dust"}>
              {available && <><span className="absolute inset-0 animate-ping rounded-full bg-paper opacity-60 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-paper" /></>}
            </span>
            {profile.availability.label}
          </span>
          <span>{profile.location}</span>
        </div>
        <AnimatedContent distance={60} duration={1.1} ease="expo.out" blur={8}>
          <h1 className="display text-[clamp(64px,13vw,200px)] !leading-[0.88] tracking-[-0.055em]">
            {first} <span className="aside">{rest.join(" ")}</span>
          </h1>
        </AnimatedContent>
        <p className="max-w-[52ch] text-[clamp(18px,1.6vw,21px)] leading-relaxed text-mist">
          Tell me what you’re building. A storefront, a platform, a tool, or a role you think I’d fit — the form below lands in my inbox, and {contact.note ? contact.note.charAt(0).toLowerCase() + contact.note.slice(1) : "email works too."}
        </p>
      </header>

      <div className="grid gap-16 pt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
        <aside className="order-last flex flex-col gap-12 lg:order-none lg:sticky lg:top-28 lg:self-start">
          {profile.email && (
            <section aria-labelledby="direct">
              <h2 id="direct" className="folio mb-4">Direct</h2>
              <CopyEmail email={profile.email} />
              {profile.alternateEmail && (
                <p className="mt-3 text-mist">
                  Or <a href={`mailto:${profile.alternateEmail}`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-paper">{profile.alternateEmail}</a>
                </p>
              )}
            </section>
          )}

          <section aria-labelledby="local">
            <h2 id="local" className="folio mb-4">Local time</h2>
            <LocalTime />
          </section>

          <section aria-labelledby="elsewhere">
            <h2 id="elsewhere" className="folio mb-2">Elsewhere</h2>
            <ul className="border-t border-rule">
              {links.map((l) => (
                <li key={l.url} className="border-b border-rule">
                  <a href={l.url} target="_blank" rel="noreferrer" className="group flex min-h-16 items-center justify-between text-[22px] font-semibold tracking-[-0.02em]">
                    <LetterSwapForward label={l.label} staggerFrom="first" />
                    <span aria-hidden className="text-dust transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-paper">
                      {l.label.startsWith("Résumé") ? "↓" : "↗"}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <a href={studioUrl} className="group rounded-[var(--radius-media)] border border-rule p-6 transition-colors hover:border-edge">
            <span className="folio">Hiring a studio?</span>
            <span className="mt-3 block text-2xl font-bold tracking-[-0.03em]">
              OZ Studio <span className="aside font-normal">— {studioUrl.replace("https://", "")}</span>
              <span aria-hidden className="ml-2 inline-block transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
            </span>
            <span className="mt-2 block text-mist">Client work lives at the studio: live sites, process and services.</span>
          </a>
        </aside>

        <section aria-label="Send a message">
          {profile.email ? <ContactForm email={profile.email} /> : <p className="text-mist">Use the links on the left to reach me.</p>}
        </section>
      </div>
    </div>
  )
}

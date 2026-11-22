import Link from "next/link"

import { LostSignal } from "@/components/site/lost-signal"

const ROUTES = [
  { href: "/#work", label: "Selected work", note: "Projects and case studies" },
  { href: "/#play", label: "The workbench", note: "Interactive experiments" },
  { href: "/contact", label: "Contact", note: "Start a conversation" },
  { href: "https://ozstudio.cc", label: "OZ Studio", note: "Client work, live sites" },
]

export default function NotFound() {
  return (
    <main className="gutter relative isolate flex min-h-[100svh] flex-col justify-between gap-12 overflow-hidden bg-ink py-8">
      <div aria-hidden className="pointer-events-none absolute -right-72 top-1/4 -z-10 size-[720px] rounded-full border border-rule before:absolute before:inset-20 before:rounded-full before:border before:border-rule after:absolute after:inset-40 after:rounded-full after:border after:border-rule" />
      <div className="folio flex justify-between gap-4">
        <Link href="/" className="!text-paper">OZ — Vol. 26</Link>
        <span>Error 404 · Lost signal</span>
      </div>

      <div className="flex flex-col gap-8">
        <LostSignal />
        <h1 className="display max-w-[14ch] text-[clamp(40px,6vw,88px)] !leading-[0.95]">
          This page <span className="aside">isn’t here.</span>
        </h1>
        <p className="max-w-[52ch] text-[18px] leading-[1.6] text-mist">
          It never existed, or a project was renamed on GitHub. One of these will get you back on track.
        </p>
      </div>

      <nav aria-label="Where to next" className="grid border-t border-rule sm:grid-cols-2 lg:grid-cols-4">
        {ROUTES.map((r) => (
          <Link key={r.href} href={r.href} className="group flex min-h-24 flex-col justify-center gap-1 border-b border-rule py-5 pr-6 transition-colors hover:bg-lift sm:px-5 sm:first:pl-0 lg:border-b-0 lg:border-r lg:last:border-r-0">
            <span className="flex items-center justify-between text-2xl font-bold tracking-[-0.03em]">
              {r.label}
              <span aria-hidden className="text-dust transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-paper">↗</span>
            </span>
            <span className="text-mist">{r.note}</span>
          </Link>
        ))}
      </nav>
    </main>
  )
}

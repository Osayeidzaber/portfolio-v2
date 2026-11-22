import Image from "next/image"
import Link from "next/link"

import { ChapterTitle, Folio } from "@/components/site/section-head"
import { Showroom, type ShowroomSite } from "@/components/studio/showroom"

/** 02a — the real client sites, browsable in place, with the studio behind them. */
export function LiveSites({ sites }: { sites: ShowroomSite[] }) {
  return (
    <section id="live" aria-labelledby="live-title" className="gutter section-y flex flex-col gap-12">
      <Folio index="02a" name="Live sites" aside={`${sites.length} websites in production`} />
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <ChapterTitle>
          <span id="live-title">
            Shipped, <span className="aside">and live.</span>
          </span>
        </ChapterTitle>
        <p className="max-w-[420px] text-[16px] leading-[1.7] text-dust">
          Real homepages from client sites I built, captured from production. Pick one, scroll inside the window, switch to phone, then open the live site and try it yourself.
        </p>
      </div>
      <Showroom sites={sites} caseBase="/work" />
      <Link
        href="https://ozstudio.cc"
        className="group grid items-center gap-10 rounded-[28px] border border-rule bg-[#0a0a0a] p-8 sm:p-14 lg:grid-cols-[1.2fr_1fr]"
      >
        <span className="flex flex-col gap-6">
          <span className="folio">Built under OZ Studio</span>
          <span className="display text-[clamp(40px,5.6vw,92px)]">
            OZ Studio. <span className="aside">Built properly.</span>
          </span>
          <span className="max-w-[460px] text-[17px] leading-[1.7] text-dust">
            My independent practice for websites, Shopify storefronts and the systems behind them. Every site above went out under it.
          </span>
          <span className="pill pill-solid h-13 self-start">Visit the studio ↗</span>
        </span>
        <span className="flex aspect-square items-center justify-center rounded-[20px] border border-rule bg-ink transition-[border-color] group-hover:border-edge">
          <Image src="/oz-studio/logo.svg" alt="OZ Studio monogram" width={1080} height={1080} className="w-[62%]" />
        </span>
      </Link>
    </section>
  )
}

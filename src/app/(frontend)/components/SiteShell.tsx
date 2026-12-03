'use client'

import { useEffect, useRef, useState } from 'react'
import Footer from './Footer'
import type { SocialLink } from '@/lib/getSiteSettings'

// Ease-out: the reveal races ahead early then settles in, instead of tracking
// scroll position 1:1.
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

export default function SiteShell({
  children,
  socialLinks,
}: {
  children: React.ReactNode
  /** Footer social profiles, read from Payload in the layout above. */
  socialLinks?: SocialLink[]
}) {
  const footerRef = useRef<HTMLDivElement>(null)
  const [footerHeight, setFooterHeight] = useState(0)
  const [revealProgress, setRevealProgress] = useState(0)

  useEffect(() => {
    const el = footerRef.current
    if (!el) return

    const update = () => setFooterHeight(el.offsetHeight)
    update()

    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    if (!footerHeight) return

    let rafId = 0
    const update = () => {
      rafId = 0
      const docHeight = document.documentElement.scrollHeight
      const revealStart = docHeight - window.innerHeight - footerHeight
      const progress = revealStart > 0 ? (window.scrollY - revealStart) / footerHeight : 1
      setRevealProgress(easeOutCubic(Math.min(1, Math.max(0, progress))))
    }
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [footerHeight])

  return (
    <>
      {/* The wrapper must stay transparent — only the page content inside it is
          opaque. The trailing spacer (exactly as tall as the footer) is the one
          part of the wrapper with nothing painted on it, so once the page has been
          scrolled far enough for that spacer to enter the viewport, the sticky
          footer sitting behind it (pulled up to overlap that same spacer via a
          matching negative margin) shows through — the page appears to slide
          up and off the footer underneath it.
          Because the wrapper stacks above the footer, it ignores pointer events so clicks
          over the spacer fall through to the footer's links; the page content
          (wrapped in a layout-neutral `contents` div) opts back in. */}
      <div className="relative z-10 pointer-events-none">
        <div className="contents pointer-events-auto">{children}</div>
        <div style={{ height: footerHeight }} aria-hidden="true" />
      </div>
      <div
        className="sticky bottom-0 z-0"
        style={footerHeight ? { marginTop: -footerHeight } : undefined}
      >
        <div ref={footerRef}>
          <Footer revealProgress={revealProgress} socialLinks={socialLinks} />
        </div>
      </div>
    </>
  )
}

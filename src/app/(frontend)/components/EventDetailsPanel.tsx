'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import type { EventCardData } from './EventCard'
import FakeScrollbar from './FakeScrollbar'
import { announceModalOpen } from './modalEvents'
import { useImageRetry } from './useImageRetry'

const TRANSITION_MS = 300

type EventDetailsPanelProps = {
  event: EventCardData
  containImage: boolean
  isOpen: boolean
  onClose: () => void
}

const EventDetailsPanel = ({ event, containImage, isOpen, onClose }: EventDetailsPanelProps) => {
  const { attempt, retrySrc, retry } = useImageRetry(event.image)
  const titleId = useId()
  const [shouldRender, setShouldRender] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true)
      announceModalOpen()

      // Two rAFs: the first lets the browser paint the just-mounted "closed"
      // position; only then does flipping to "visible" register as a change
      // to transition from, instead of getting batched into the same paint.
      let innerRaf = 0
      const outerRaf = requestAnimationFrame(() => {
        innerRaf = requestAnimationFrame(() => {
          setIsVisible(true)
          closeButtonRef.current?.focus()
        })
      })
      return () => {
        cancelAnimationFrame(outerRaf)
        cancelAnimationFrame(innerRaf)
      }
    }

    setIsVisible(false)
    const timeout = setTimeout(() => setShouldRender(false), TRANSITION_MS)
    return () => clearTimeout(timeout)
  }, [isOpen])

  useEffect(() => {
    if (!shouldRender) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [shouldRender, onClose])

  if (!shouldRender || typeof document === 'undefined') return null

  return createPortal(
    <div className="fixed inset-0 z-50">
      <div
        className={`absolute inset-0 bg-black/50 transition-[opacity,backdrop-filter] duration-300 ${
          isVisible ? 'opacity-100 backdrop-blur-sm' : 'opacity-0 backdrop-blur-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`absolute top-0 right-0 h-full w-full max-w-md bg-white flex flex-col shadow-xl transition-transform duration-300 ease-out ${
          isVisible ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="relative flex-1 min-h-0">
          <FakeScrollbar target={scrollRef} variant="dark" />
          <div ref={scrollRef} className="h-full overflow-y-auto no-scrollbar">
            <div className="flex justify-end p-4">
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="text-black/60 hover:opacity-70 text-xl leading-none"
              >
                ✕
              </button>
            </div>

            <div className="px-6">
              <div className="w-full aspect-[4/3] bg-[#EBEBEB]">
                <Image
                  src={retrySrc}
                  key={`${event.image}-${attempt}`}
                  unoptimized={attempt > 0}
                  onError={retry}
                  alt={event.title}
                  width={450}
                  height={340}
                  className={`w-full h-full object-contain ${containImage ? '' : 'sm:object-cover'}`}
                />
              </div>

              <h2 id={titleId} className="font-semibold text-2xl mt-6">
                {event.title}
              </h2>

              <p className="text-sm text-black/70 mt-1">{event.subtitle}</p>

              <p className="text-sm mt-4 text-black/70 leading-relaxed">{event.description}</p>

              {event.performances.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-semibold">Times:</p>
                  <ul className="mt-2 space-y-1">
                    {event.performances.map((performance, idx) => (
                      <li key={idx} className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <span>{performance.time}</span>
                        <span>{performance.date}</span>
                        <span className="text-black/70 text-right ml-auto">
                          {performance.venue}
                        </span>
                        {performance.bookingUrl && (
                          <a
                            href={performance.bookingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Book ${event.title} — ${performance.date}, ${performance.time}${performance.venue ? `, ${performance.venue}` : ''}`}
                            className="inline-flex items-center gap-1 underline transition-opacity hover:opacity-70"
                          >
                            Book
                            <Image
                              src="/arrow-up-right.svg"
                              alt=""
                              width={12}
                              height={12}
                              aria-hidden="true"
                            />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {event.links.length > 0 && (
                <div className="flex flex-wrap gap-x-8 gap-y-3 mt-6 text-sm">
                  {event.links.map((link) => (
                    <a
                      key={`${link.label}-${link.href}`}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 underline hover:opacity-70"
                    >
                      {link.label}
                      <Image
                        src="/arrow-up-right.svg"
                        alt=""
                        width={20}
                        height={20}
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {(event.footerNote || (event.ctaLabel && event.ctaHref)) && (
          <div className="bg-black text-white flex items-center justify-between px-6 py-4">
            <span className="text-sm">{event.footerNote}</span>
            {event.ctaLabel && event.ctaHref && (
              <a
                href={event.ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm font-semibold hover:opacity-70"
              >
                {event.ctaLabel}
                <Image
                  src="/arrow-up-right.svg"
                  alt=""
                  width={20}
                  height={20}
                  aria-hidden="true"
                  className="brightness-0 invert"
                />
              </a>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

export default EventDetailsPanel

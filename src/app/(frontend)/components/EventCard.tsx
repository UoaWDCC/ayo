'use client'

import { gsap } from 'gsap'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

import EventDetailsPanel from './EventDetailsPanel'
import { useImageRetry } from './useImageRetry'

export type EventPerformance = {
  time: string
  date: string
  venue: string
  bookingUrl?: string
}

export type EventLink = {
  label: string
  href: string
}

export type EventCardData = {
  id: string | number
  title: string
  subtitle: string
  image: string
  description: string
  performances: EventPerformance[]
  links: EventLink[]
  /** left-side label in the modal's bottom bar, e.g. "Tickets available." or "Photos available." */
  footerNote?: string
  ctaLabel?: string
  ctaHref?: string
  footerLabel?: string
}

const EventCard = ({ event }: { event: EventCardData }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [containImage, setContainImage] = useState(false)
  const { attempt, retrySrc, retry } = useImageRetry(event.image)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const card = cardRef.current
    const image = imageRef.current
    if (!card || !image) return

    const onEnter = () => {
      gsap.to(card, { y: -4, duration: 0.25, ease: 'power2.out' })
      if (!containImage) gsap.to(image, { scale: 1.05, duration: 0.4, ease: 'power2.out' })
    }
    const onLeave = () => {
      gsap.to(card, { y: 0, duration: 0.25, ease: 'power2.in' })
      gsap.to(image, { scale: 1, duration: 0.4, ease: 'power2.in' })
    }

    card.addEventListener('mouseenter', onEnter)
    card.addEventListener('mouseleave', onLeave)

    return () => {
      card.removeEventListener('mouseenter', onEnter)
      card.removeEventListener('mouseleave', onLeave)
    }
  }, [attempt, containImage])

  return (
    <div ref={cardRef} className="text-black">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsPanelOpen(true)}
        aria-haspopup="dialog"
        className="block w-full text-left cursor-pointer"
      >
        <div className="w-full aspect-[4/3] overflow-hidden bg-[#EBEBEB]">
          <Image
            ref={imageRef}
            src={retrySrc}
            key={`${event.image}-${attempt}`}
            unoptimized={attempt > 0}
            onError={retry}
            alt={event.title}
            width={400}
            height={300}
            onLoad={(e) => {
              const { naturalWidth, naturalHeight } = e.currentTarget
              const ratio = naturalWidth / naturalHeight
              setContainImage(ratio < 1.1 || ratio > 1.6)
            }}
            className={`w-full h-full ${containImage ? 'object-contain' : 'object-cover'}`}
          />
        </div>

        <h3 className="font-semibold text-lg mt-4">{event.title}</h3>

        <p className="text-sm text-muted mt-1">{event.subtitle}</p>

        <p className="text-sm mt-3 text-black/70 line-clamp-3">{event.description}</p>
      </button>

      {(event.links.length > 0 || event.footerLabel) && (
        <div className="mt-4 text-sm">
          {event.links.length > 0 && (
            <div className="flex flex-wrap gap-x-8 gap-y-3">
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

          {event.footerLabel && (
            <span className="block mt-4 text-xs uppercase font-semibold text-black">
              {event.footerLabel}
            </span>
          )}
        </div>
      )}

      <EventDetailsPanel
        event={event}
        containImage={containImage}
        isOpen={isPanelOpen}
        onClose={() => {
          setIsPanelOpen(false)
          triggerRef.current?.focus()
        }}
      />
    </div>
  )
}

export default EventCard

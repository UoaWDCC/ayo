'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

const MAX_RETRIES = 3
const RETRY_DELAY_MS = 1000

export default function PersonImage({
  src,
  alt,
  sizes,
  position,
}: {
  src: string
  alt: string
  sizes: string
  position?: string
}) {
  const [attempt, setAttempt] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const retrySrc =
    attempt > 0 && src.startsWith('/api/media/file/')
      ? `${src.split('#')[0]}${src.includes('?') ? '&' : '?'}imageRetry=${attempt}`
      : src

  return (
    <Image
      key={attempt}
      src={retrySrc}
      alt={alt}
      fill
      sizes={sizes}
      className="object-cover"
      style={{ objectPosition: position }}
      unoptimized={attempt > 0}
      onError={() => {
        if (attempt >= MAX_RETRIES || timer.current) return
        timer.current = setTimeout(() => {
          timer.current = null
          setAttempt(attempt + 1)
        }, RETRY_DELAY_MS)
      }}
    />
  )
}

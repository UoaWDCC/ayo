'use client'

import Image from 'next/image'
import { useImageRetry } from './useImageRetry'

export default function RetryImage({
  src,
  alt,
  sizes,
  position,
  className = 'object-cover',
  priority = false,
}: {
  src: string
  alt: string
  sizes: string
  position?: string
  className?: string
  priority?: boolean
}) {
  const { attempt, retrySrc, retry } = useImageRetry(src)

  return (
    <Image
      key={attempt}
      src={retrySrc}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
      style={{ objectPosition: position }}
      unoptimized={attempt > 0}
      onError={retry}
    />
  )
}

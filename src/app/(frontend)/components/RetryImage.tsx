'use client'

import Image, { type ImageProps } from 'next/image'
import { forwardRef } from 'react'
import { useImageRetry } from './useImageRetry'

type RetryImageProps = Omit<ImageProps, 'src'> & { src: string; position?: string }

const RetryImage = forwardRef<HTMLImageElement, RetryImageProps>(function RetryImage(
  {
    src,
    alt,
    position,
    style,
    onError,
    fill,
    width,
    height,
    unoptimized,
    className = 'object-cover',
    ...props
  },
  ref,
) {
  const { attempt, retrySrc, retry } = useImageRetry(src)

  return (
    <Image
      {...props}
      ref={ref}
      src={retrySrc}
      alt={alt}
      className={className}
      fill={fill ?? (!width && !height)}
      width={width}
      height={height}
      style={position ? { ...style, objectPosition: position } : style}
      unoptimized={unoptimized || attempt > 0}
      onError={(event) => {
        if (attempt < 3) retry()
        else onError?.(event)
      }}
    />
  )
})

export default RetryImage

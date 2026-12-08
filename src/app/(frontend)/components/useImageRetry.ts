'use client'

import { useEffect, useRef, useState } from 'react'

export function useImageRetry(src: string) {
  const [state, setState] = useState({ src, attempt: 0 })
  const attempt = state.src === src ? state.attempt : 0
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = null
    },
    [src],
  )

  const retrySrc =
    attempt > 0 && src.startsWith('/api/media/file/')
      ? `${src.split('#')[0]}${src.includes('?') ? '&' : '?'}imageRetry=${attempt}`
      : src

  const retry = () => {
    if (attempt >= 3 || timer.current) return
    const delay = 1000 * 2 ** attempt + Math.random() * 500
    timer.current = setTimeout(() => {
      timer.current = null
      setState({ src, attempt: attempt + 1 })
    }, delay)
  }

  return { attempt, retrySrc, retry }
}

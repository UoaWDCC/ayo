import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import RetryImage from './RetryImage'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('RetryImage', () => {
  it('retries a failed CMS image three times before reporting failure', () => {
    vi.useFakeTimers()
    const onError = vi.fn()
    render(
      <RetryImage
        src="/api/media/file/photo.jpg"
        alt="Photo"
        width={400}
        height={300}
        onError={onError}
      />,
    )

    for (let attempt = 1; attempt <= 3; attempt++) {
      fireEvent.error(screen.getByAltText('Photo'))
      act(() => vi.advanceTimersByTime(1000))
      expect(screen.getByAltText('Photo').getAttribute('src')).toContain(`imageRetry=${attempt}`)
      expect(onError).not.toHaveBeenCalled()
    }

    fireEvent.error(screen.getByAltText('Photo'))
    expect(onError).toHaveBeenCalledOnce()
  })
})

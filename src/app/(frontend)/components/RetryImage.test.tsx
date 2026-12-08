import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import RetryImage from './RetryImage'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('RetryImage', () => {
  it('retries a failed CMS image three times before reporting failure', () => {
    vi.useFakeTimers()
    vi.spyOn(Math, 'random').mockReturnValue(0)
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
      const delay = 1000 * 2 ** (attempt - 1)
      act(() => vi.advanceTimersByTime(delay - 1))
      expect(screen.getByAltText('Photo').getAttribute('src')).not.toContain(
        `imageRetry=${attempt}`,
      )
      act(() => vi.advanceTimersByTime(1))
      expect(screen.getByAltText('Photo').getAttribute('src')).toContain(`imageRetry=${attempt}`)
      expect(onError).not.toHaveBeenCalled()
    }

    fireEvent.error(screen.getByAltText('Photo'))
    expect(onError).toHaveBeenCalledOnce()
  })
})

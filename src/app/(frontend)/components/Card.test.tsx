import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import Card from './Card'

vi.mock('next/navigation', () => ({ usePathname: () => '/about-us' }))

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('player photo', () => {
  it('retries the original image three times after the optimized image fails', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    render(<Card person={{ name: 'AYO player', imageUrl: '/api/media/file/player.jpg' }} />)
    expect(screen.getByRole('img', { name: 'AYO player' }).getAttribute('src')).toContain(
      '/_next/image',
    )
    for (let retry = 1; retry <= 3; retry++) {
      fireEvent.error(screen.getByRole('img', { name: 'AYO player' }))
      act(() => vi.advanceTimersByTime(1000 * 2 ** (retry - 1) + 500))
      const url = new URL(
        screen.getByRole('img', { name: 'AYO player' }).getAttribute('src')!,
        window.location.href,
      )
      expect(url.pathname).toBe('/api/media/file/player.jpg')
      expect(url.searchParams.get('imageRetry')).toBe(String(retry))
    }
    fireEvent.error(screen.getByRole('img', { name: 'AYO player' }))
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByRole('img', { name: 'AYO player' }).getAttribute('src')).toContain(
      'imageRetry=3',
    )
  })
})

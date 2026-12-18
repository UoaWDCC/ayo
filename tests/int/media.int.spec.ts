import { describe, expect, it } from 'vitest'
import { mediaUrl } from '@/lib/media'

/* Tests whether the correct media URL is returned for a given size */
describe('mediaUrl', () => {
  const sizes = {
    card: { url: '/api/media/file/a-768x576.jpg' },
    desktop: { url: '/api/media/file/a-2048x1536.jpg' },
  }
  // Test 01: Return a card-sized image when requested
  it('returns the requested size when present', () => {
    expect(mediaUrl({ url: '/api/media/file/a.jpg', sizes }, 'card')).toBe(
      '/api/media/file/a-768x576.jpg',
    )
  })
  // Test 02: Fall back to the next larger copy when the requested size (tablet) is missing
  it('falls back to the next larger size', () => {
    expect(mediaUrl({ url: '/api/media/file/a.jpg', sizes }, 'tablet')).toBe(
      '/api/media/file/a-2048x1536.jpg',
    )
  })
  // Test 03: Return the original image when there are no sizes available
  it('falls back to the original when there are no sizes', () => {
    expect(mediaUrl({ url: '/api/media/file/a.jpg' }, 'card')).toBe('/api/media/file/a.jpg')
  })
  // Test 04: Return null when the media object is not valid
  it.each([42, 'abc123', null, undefined])('returns null for an unpopulated relation (%s)', (value) => {
    expect(mediaUrl(value, 'card')).toBeNull()
  })
  // Test 05: Skip a resized copy that is not smaller than the original
  it('skips a copy that is not smaller than the original', () => {
    const png = {
      url: '/api/media/file/b.png',
      filesize: 1000,
      sizes: {
        card: { url: '/api/media/file/b-768x1665.png', filesize: 700 },
        desktop: { url: '/api/media/file/b-1179x2556.png', filesize: 1300 },
      },
    }
    expect(mediaUrl(png, 'card')).toBe('/api/media/file/b-768x1665.png')
    expect(mediaUrl(png, 'desktop')).toBe('/api/media/file/b.png')
  })
})

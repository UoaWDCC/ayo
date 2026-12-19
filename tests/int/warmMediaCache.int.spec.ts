// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Media } from '@/payload-types'
import { warmMediaCache, warmPaths } from '@/hooks/warmMediaCache'
                                                                              import { resolveHeroImage } from '@/lib/heroImage'

// after() runs its callback straight away; tests await it through after.mock.results.
const { after } = vi.hoisted(() => ({ after: vi.fn((fn: () => Promise<void>) => fn()) }))
vi.mock('next/server', () => ({ after }))
const fetchMock = vi.fn()
vi.stubGlobal('fetch', fetchMock)
const logger = { warn: vi.fn() }

const image = {
  filename: 'a.jpg',
  mimeType: 'image/jpeg',
  url: '/api/media/file/a.jpg',
  filesize: 1000,
  sizes: {
    card: { url: '/api/media/file/a-768.jpg', filesize: 100 },
    desktop: { url: '/api/media/file/a-2048.jpg', filesize: 500 },
  },
} as Media
const run = (args: Record<string, unknown> = {}) =>
  warmMediaCache({
    doc: image,
    previousDoc: {},
    operation: 'create',
    context: {},
    req: { origin: 'http://localhost:3000', payload: { logger } },
    ...args,
  } as unknown as Parameters<typeof warmMediaCache>[0])

beforeEach(() => {
  vi.clearAllMocks()
  vi.unstubAllEnvs()
  fetchMock.mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) })
})

describe('warmPaths', () => {
  it('returns every width for distinct card and desktop copies, with the url encoded', () => {
    const paths = warmPaths(image)
    expect(paths).toHaveLength(14)
    expect(paths).toContain('/_next/image?url=%2Fapi%2Fmedia%2Ffile%2Fa-768.jpg&w=640&q=75')
  })
  it('warms one source when card and desktop resolve to the same URL', () => {
    expect(warmPaths({ ...image, sizes: {} })).toHaveLength(7)
  })
  it('covers the banner image a page hero requests', () => {
    const hero = resolveHeroImage({ ...image, width: 4000, height: 3000 })
    expect(hero).toEqual({ url: '/api/media/file/a-2048.jpg', width: 4000, height: 3000 })
    expect(warmPaths(image)).toContain(
      `/_next/image?url=${encodeURIComponent(hero.url)}&w=1080&q=75`,
    )
  })
})

describe('warmMediaCache', () => {
  it('fetches every path from the request origin on create', async () => {
    expect(run()).toBe(image)
    await after.mock.results[0]?.value
    expect(fetchMock).toHaveBeenCalledTimes(14)
    expect(String(fetchMock.mock.calls[0][0])).toBe(`http://localhost:3000${warmPaths(image)[0]}`)
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ headers: { Accept: 'image/webp' } })
  })
  it.each([
    ['an update with the same file', { operation: 'update', previousDoc: image }],
    ['a non-image', { doc: { ...image, mimeType: 'application/pdf' } }],
    ['an SVG', { doc: { ...image, mimeType: 'image/svg+xml' } }],
    ['disableWarm', { context: { disableWarm: true } }],
    ['no base URL', { req: { origin: '', payload: { logger } } }],
  ])('skips %s', (_name, args) => {
    vi.stubEnv('PAYLOAD_PUBLIC_URL', '')
    run(args)
    expect(after).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('logs and carries on when a fetch rejects', async () => {
    fetchMock.mockRejectedValue(new Error('down'))
    run()
    await expect(after.mock.results[0]?.value).resolves.toBeUndefined()
    expect(logger.warn).toHaveBeenCalledTimes(14)
  })
})

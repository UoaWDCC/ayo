import type { Media } from '@/payload-types'

const SIZE_ORDER = ['card', 'tablet', 'desktop'] as const
export type SizeName = (typeof SIZE_ORDER)[number]

/** Returns the URL of the requested resized copy, else the next larger one, else the original. */
export function mediaUrl(media: unknown, size: SizeName = 'desktop'): string | null {
  if (typeof media !== 'object' || media === null) return null
  const doc = media as Media

  for (const name of SIZE_ORDER.slice(SIZE_ORDER.indexOf(size))) {
    const copy = doc.sizes?.[name]
    if (!copy?.url) continue
    // A copy can be bigger than the original (e.g. a small PNG), so skip it.
    if (copy.filesize && doc.filesize && copy.filesize >= doc.filesize) continue
    return copy.url
  }
  return doc.url ?? null
}

import type { CollectionAfterChangeHook } from 'payload'
import { after } from 'next/server'
import type { Media } from '@/payload-types'
import { mediaUrl } from '@/lib/media'

// Keep in sync with deviceSizes in next.config.mjs. (Most requested order)
export const WARM_WIDTHS = [828, 1080, 640, 1200, 1920, 750, 2048]

/**
 * The exact URLs next/image requests for the card and desktop copies at each width. The
 * optimizer caches by exact URL, so they must match. A shared copy is listed once.
 */
export function warmPaths(doc: Media): string[] {
  const sources = new Set(
    [mediaUrl(doc, 'card'), mediaUrl(doc, 'desktop')].filter((s): s is string => Boolean(s)),
  )
  return [...sources].flatMap((src) =>
    WARM_WIDTHS.map((w) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`),
  )
}

/**
 * When an image is uploaded or replaced, requests its warmPaths URLs so the first visitor
 * gets a cached copy. Runs after the response, so saving isn't slowed. Failures are only logged.
 */
export const warmMediaCache: CollectionAfterChangeHook<Media> = ({
  doc,
  previousDoc,
  operation,
  req,
  context,
}) => {
  if (context.disableWarm) return doc
  const newFile = operation === 'create' || doc.filename !== previousDoc?.filename
  const isImage = doc.mimeType?.startsWith('image/') && doc.mimeType !== 'image/svg+xml'
  if (!newFile || !isImage) return doc

  const base = req.origin || process.env.PAYLOAD_PUBLIC_URL
  if (!base) return doc
  const paths = warmPaths(doc)

  try {
    // One request at a time, so a single upload never runs 14 resizes at once.
    after(async () => {
      for (const path of paths) {
        try {
          const res = await fetch(new URL(path, base), {
            headers: { Accept: 'image/webp' },
            signal: AbortSignal.timeout(20_000),
          })
          await res.arrayBuffer()
          if (!res.ok) req.payload.logger.warn(`warm ${res.status} ${path}`)
        } catch (err) {
          req.payload.logger.warn(`warm failed ${path}: ${(err as Error).message}`)
        }
      }
    })
  } catch {
    // after() isn't available outside a request (e.g. scripts)
  }
  return doc
}

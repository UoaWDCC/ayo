import type { Block } from 'payload'

/**
 * Rich Text block:
 *
 * Freeform text section for page content.
 * - content: Lexical rich text field (stores structured JSON, rendered
 *   on the frontend via @payloadcms/richtext-lexical/react)
 */

export const RichText: Block = {
  slug: 'rich-text',
  fields: [
    {
      name: 'subtitle',
      type: 'text',
      admin: { description: 'Optional subtitle for the About Us players, team or alumni section.' },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
    },
  ],
}

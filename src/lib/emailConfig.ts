import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

export function emailConfig(env: Partial<NodeJS.ProcessEnv>) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM_ADDRESS, PAYLOAD_PUBLIC_URL } =
    env
  const values = [
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASSWORD,
    SMTP_FROM_ADDRESS,
    PAYLOAD_PUBLIC_URL,
  ]
  if (values.every((value) => !value)) return undefined
  if (values.some((value) => !value))
    throw new Error('Complete all SMTP settings and PAYLOAD_PUBLIC_URL to enable email.')
  const port = Number(SMTP_PORT)
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error('SMTP_PORT must be a valid port number.')
  let publicURL: URL
  try {
    publicURL = new URL(PAYLOAD_PUBLIC_URL!)
  } catch {
    throw new Error('PAYLOAD_PUBLIC_URL must be a valid website URL.')
  }
  if (
    !['http:', 'https:'].includes(publicURL.protocol) ||
    publicURL.username ||
    publicURL.password ||
    publicURL.pathname !== '/' ||
    publicURL.search ||
    publicURL.hash
  )
    throw new Error('PAYLOAD_PUBLIC_URL must be a website origin without a path.')
  if (env.NODE_ENV === 'production' && publicURL.protocol !== 'https:')
    throw new Error('PAYLOAD_PUBLIC_URL must use HTTPS in production.')
  return {
    serverURL: publicURL.origin,
    email: nodemailerAdapter({
      defaultFromAddress: SMTP_FROM_ADDRESS!,
      defaultFromName: 'Auckland Youth Orchestra',
      skipVerify: true,
      transportOptions: {
        host: SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
      },
    }),
  }
}

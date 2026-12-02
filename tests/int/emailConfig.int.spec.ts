import { describe, expect, it } from 'vitest'
import { emailConfig } from '@/lib/emailConfig'

const settings = {
  NODE_ENV: 'production' as const,
  PAYLOAD_PUBLIC_URL: 'https://ayo.example',
  SMTP_HOST: 'smtp.example',
  SMTP_PORT: '587',
  SMTP_USER: 'example',
  SMTP_PASSWORD: 'example-secret',
  SMTP_FROM_ADDRESS: 'ayo@example.com',
}

describe('Admin email configuration', () => {
  it('keeps email optional when no settings are provided', () => {
    expect(emailConfig({})).toBeUndefined()
  })
  it('sets the public origin when all settings are supplied', () => {
    expect(emailConfig(settings)?.serverURL).toBe('https://ayo.example')
  })
  it('rejects incomplete settings and invalid ports', () => {
    expect(() => emailConfig({ SMTP_HOST: 'smtp.example' })).toThrow('Complete all SMTP settings')
    expect(() => emailConfig({ ...settings, SMTP_PORT: 'invalid' })).toThrow('SMTP_PORT')
  })
  it('rejects unsafe reset-link origins', () => {
    expect(() => emailConfig({ ...settings, PAYLOAD_PUBLIC_URL: 'http://ayo.example' })).toThrow(
      'HTTPS',
    )
    expect(() =>
      emailConfig({ ...settings, PAYLOAD_PUBLIC_URL: 'https://ayo.example/path' }),
    ).toThrow('origin')
  })
})

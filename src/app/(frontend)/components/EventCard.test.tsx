import { describe, expect, it, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import EventCard, { type EventCardData } from './EventCard'
import PageTransitionProvider, { usePageTransitionPhase } from './PageTransitionProvider'

vi.mock('next/navigation', () => ({
  usePathname: () => '/concerts-events',
  useRouter: () => ({ push: vi.fn() }),
}))

function TransitionStatus() {
  const phase = usePageTransitionPhase()
  return <output aria-label="Page transition">{phase}</output>
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const event: EventCardData = {
  id: 1,
  title: 'Séjourné, Bizet & Dvorak',
  subtitle: 'Sun, 21 June · Auckland Town Hall',
  image: '/hero-placeholder.jpg',
  description: 'A programme shaped by the vivid colour of Georges Bizet.',
  performances: [{ time: '19:30', date: 'Sunday, 21 June', venue: 'Auckland Town Hall' }],
  links: [{ label: 'Recordings', href: '/recordings' }],
  footerNote: 'Photos available.',
  ctaLabel: 'See Now',
  ctaHref: '/see-now',
}

describe('EventCard', () => {
  it('retries a failed event image and fits the recovered poster', async () => {
    vi.useFakeTimers()
    render(<EventCard event={{ ...event, image: '/api/media/file/poster.jpg' }} />)
    fireEvent.error(screen.getByAltText(event.title))
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByAltText(event.title).getAttribute('src')).toContain(
      '/api/media/file/poster.jpg?imageRetry=1',
    )
    const image = screen.getByAltText(event.title)
    Object.defineProperties(image, {
      naturalWidth: { configurable: true, value: 1000 },
      naturalHeight: { configurable: true, value: 500 },
    })
    await act(async () => {
      fireEvent.load(image)
    })
    expect(image.className).toContain('object-contain')
  })

  it('shows wide posters in full', async () => {
    render(<EventCard event={event} />)
    const image = screen.getByAltText(event.title)

    Object.defineProperties(image, {
      naturalWidth: { configurable: true, value: 1000 },
      naturalHeight: { configurable: true, value: 500 },
    })
    fireEvent.load(image)
    await waitFor(() => expect(image.className).toContain('object-contain'))
  })

  it('renders the card summary and does not show panel content until opened', () => {
    render(<EventCard event={event} />)

    expect(screen.getByText(event.title)).toBeTruthy()
    expect(screen.getByText(event.subtitle)).toBeTruthy()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('opens the side panel with performance details when the card is clicked', () => {
    render(<EventCard event={event} />)

    fireEvent.click(screen.getByRole('button', { name: new RegExp(event.title) }))

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeTruthy()
    expect(screen.getByText('Times:')).toBeTruthy()
    expect(screen.getByText('Sunday, 21 June')).toBeTruthy()
    expect(screen.getByText(/See Now/)).toBeTruthy()
  })

  it('closes the panel when the close button is clicked', async () => {
    render(<EventCard event={event} />)

    fireEvent.click(screen.getByRole('button', { name: new RegExp(event.title) }))
    expect(screen.getByRole('dialog')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /close/i }))
    // panel unmounts after its exit transition, so wait for it rather than asserting instantly
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('closes the panel on Escape', async () => {
    render(<EventCard event={event} />)

    fireEvent.click(screen.getByRole('button', { name: new RegExp(event.title) }))
    expect(screen.getByRole('dialog')).toBeTruthy()

    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('renders the exact per-performance booking and programme destinations', () => {
    render(
      <EventCard
        event={{
          ...event,
          performances: [{ ...event.performances[0], bookingUrl: 'https://example.org/tickets' }],
          links: [
            { label: 'Programme', href: '/sample.pdf' },
            { label: 'Photos 1', href: 'https://example.org/photos-1' },
            { label: 'Photos 2', href: 'https://example.org/photos-2' },
          ],
        }}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: new RegExp(event.title) }))
    expect(screen.getByRole('link', { name: /^Book Séjourné/ }).getAttribute('href')).toBe(
      'https://example.org/tickets',
    )
    const panel = within(screen.getByRole('dialog'))
    expect(panel.getByRole('link', { name: 'Programme' }).getAttribute('href')).toBe('/sample.pdf')
    expect(panel.getByRole('link', { name: 'Photos 2' }).getAttribute('href')).toBe(
      'https://example.org/photos-2',
    )
    for (const link of screen.getAllByRole('link', { name: 'Photos 2' })) {
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    }
  })

  it('does not render a footer action without a destination', () => {
    render(<EventCard event={{ ...event, ctaHref: undefined, footerNote: undefined }} />)
    fireEvent.click(screen.getByRole('button', { name: new RegExp(event.title) }))
    expect(screen.queryByRole('link', { name: 'See Now' })).toBeNull()
  })

  it('opens uploaded resources without starting the page transition', () => {
    const programme = '/api/media/file/programme.pdf'
    render(
      <PageTransitionProvider>
        <div onClick={(event) => event.preventDefault()}>
          <TransitionStatus />
          <EventCard
            event={{
              ...event,
              links: [{ label: 'Programme', href: programme }],
              ctaLabel: 'View programme',
              ctaHref: programme,
              performances: [{ ...event.performances[0], bookingUrl: '/tickets' }],
            }}
          />
        </div>
      </PageTransitionProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: new RegExp(event.title) }))
    const links = [
      ...screen.getAllByRole('link', { name: /^Programme$/ }),
      screen.getByRole('link', { name: 'View programme' }),
      screen.getByRole('link', { name: /^Book Séjourné/ }),
    ]
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
      fireEvent.click(link)
      expect(screen.getByLabelText('Page transition').textContent).toBe('idle')
    }
  })
})

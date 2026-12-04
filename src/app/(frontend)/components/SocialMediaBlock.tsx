import Image from 'next/image'
import RetryImage from './RetryImage'
import Link from 'next/link'

import Button from './Button'
import StaggerReveal from './StaggerReveal'
import { getInstagramFeed } from '@/lib/instagramFeedHelper'
import { getSiteSettings, instagramHandle } from '@/lib/getSiteSettings'

export default async function SocialMediaBlock() {
  const [{ posts }, settings] = await Promise.all([
    getInstagramFeed({ limit: 8 }),
    getSiteSettings(),
  ])

  // Profile link and the @handle beside it both come from the one setting, so
  // the name on screen can't drift from the account it links to.
  const instagramUrl = settings?.social?.instagram?.trim() || null
  const handle = instagramHandle(instagramUrl)

  return (
    <section className="bg-white w-full">
      <div className="mx-8 md:mx-20 lg:mx-24 xl:mx-32 py-12.5">
        <StaggerReveal fadeClass="social-fade">
          <h2 className="social-fade font-semibold text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">
            Follow Us
          </h2>
          <p className="social-fade mt-4 text-[18px] leading-[22px] text-[#B2B2B2] italic">
            Rehearsals, concerts and life in the orchestra, as it happens on Instagram.
          </p>

          <div className="social-fade flex flex-wrap items-center justify-between gap-4 mt-8">
            <div className="flex min-w-0 max-w-full items-center gap-x-3 sm:gap-x-4">
              <div className="w-10 h-10 sm:w-[52px] sm:h-[52px] shrink-0 rounded-full bg-[#EBEBEB] overflow-hidden">
                <Image
                  className="w-full h-full object-cover"
                  src="/hero-placeholder.jpg"
                  width={52}
                  height={52}
                  alt="Auckland Youth Orchestra"
                />
              </div>
              {handle && (
                <span className="min-w-0 font-semibold text-[16px] sm:text-[18px] leading-[22px] [overflow-wrap:anywhere]">
                  {handle}
                </span>
              )}
            </div>

            {instagramUrl && (
              <Button href={instagramUrl} external>
                Follow
              </Button>
            )}
          </div>

          <hr className="border-[#EBEBEB] mt-6" />

          {posts.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-fade block overflow-hidden bg-[#EBEBEB] transition-opacity hover:opacity-70"
                >
                  <RetryImage
                    className="w-full h-auto aspect-square object-cover"
                    src={post.imageUrl}
                    width={279}
                    height={279}
                    alt={post.caption ? post.caption.slice(0, 120) : 'Instagram post'}
                  />
                </Link>
              ))}
            </div>
          )}
        </StaggerReveal>
      </div>
    </section>
  )
}

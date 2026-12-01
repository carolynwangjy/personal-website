import { SectionPage } from 'app/components/section-page'

// the root shows the same section as the front page, so canonical points there
// and the two don't compete as separate pages in search
export const metadata = {
  title: 'blog',
  alternates: { canonical: '/' },
}

export default function Page() {
  return <SectionPage current="blog" />
}

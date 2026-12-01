import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { CustomMDX } from 'app/components/mdx'
import { CourseFilter } from 'app/components/course-filter'
import { KeepScroll, rememberScroll } from 'app/components/keep-scroll'
import { TabRow } from 'app/components/tab-row'
import { getPosts, postHref, type Collection } from 'app/lib/posts'
import { formatDate } from 'app/lib/format-date'
import { inline } from 'app/lib/inline'
import { getHobbies } from 'app/lib/hobbies'
import { getIntro } from 'app/lib/intro'
import { getSections, type Section, type SectionId } from 'app/lib/sections'
import { courses } from 'app/data/courses'
import { teaching, type Item } from 'app/data/teaching'
import { experience, type Group } from 'app/data/experience'

/** `2022-11-11` → `nov 2022` */
function monthYear(publishedAt: string) {
  return formatDate(publishedAt.slice(0, 7)).toLowerCase()
}

function PostList({ collection }: { collection: Collection }) {
  return (
    <ul>
      {getPosts(collection).map((post) => (
        <li key={post.slug}>
          <Link href={postHref(post)}>
            {post.metadata.displayTitle || post.metadata.title}{' '}
            <span className="meta">({monthYear(post.metadata.publishedAt)})</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Links({ links }: { links?: Item['links'] }) {
  return (
    <>
      {links?.map((link, i) => (
        <React.Fragment key={link.label}>
          {i > 0 && <span className="rule"> / </span>}
          {link.url ? (
            <a href={link.url} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          ) : (
            <span className="rule">{link.label}</span>
          )}
        </React.Fragment>
      ))}
    </>
  )
}

/** for the bullet branch: the meta reads inline, before the links */
function Resources({ item }: { item: Item }) {
  return (
    <>
      {item.meta && (
        <>
          <span className="meta">{item.meta}</span>
          {item.links && ' '}
        </>
      )}
      <Links links={item.links} />
    </>
  )
}

function CourseList() {
  return (
    <>
      {courses.map((semester) => (
        <React.Fragment key={semester.term}>
          <h2>{semester.term}</h2>
          <ul>
            {semester.courses.map((course, i) => (
              <li key={i}>{inline(course)}</li>
            ))}
          </ul>
        </React.Fragment>
      ))}
    </>
  )
}

function HobbyList() {
  return (
    <ul>
      {getHobbies().map((hobby) => (
        <li key={hobby.slug}>
          <Link href={`/hobbies/${hobby.slug}`}>{hobby.title}</Link>
        </li>
      ))}
    </ul>
  )
}

function TeachingList() {
  return (
    <CourseFilter options={teaching.map(({ id, short }) => ({ id, short }))}>
      {teaching.map((group) => (
        <React.Fragment key={group.id}>
          <h2>{group.heading}</h2>
          {group.table ? (
            <div className="rows">
              {group.items.map((item, i) => (
                <div className="row" key={i}>
                  <span className="row-topic">
                    {inline(item.text)}
                    {item.meta && <span className="meta"> ({item.meta})</span>}
                  </span>
                  <span className="row-links">
                    <Links links={item.links} />
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <ul>
              {group.items.map((item, i) => (
                <li key={i}>
                  {inline(item.text)}{' '}
                  <Resources item={item} />
                </li>
              ))}
            </ul>
          )}
        </React.Fragment>
      ))}
    </CourseFilter>
  )
}

/** industry / research / teaching, or community / writing — an h2 per group */
function GroupedEntries({ groups }: { groups: Group[] }) {
  return (
    <>
      {groups.map((group) => (
        <React.Fragment key={group.heading}>
          <h2>{group.heading}</h2>
          <ul className="entries">
            {group.entries.map((entry, i) => (
              <li key={i}>
                {entry.role},{' '}
                {entry.url ? (
                  <a href={entry.url} target="_blank" rel="noopener noreferrer">
                    {entry.org}
                  </a>
                ) : (
                  entry.org
                )}{' '}
                <span className="meta">({entry.dates})</span>
              </li>
            ))}
          </ul>
        </React.Fragment>
      ))}
    </>
  )
}

const CONTENT: Record<SectionId, React.ReactNode> = {
  // the fiction tab links off-site, so this section never renders here
  fiction: null,
  blog: <PostList collection="blog" />,
  teaching: <TeachingList />,
  courses: <CourseList />,
  experience: <GroupedEntries groups={experience} />,
  hobbies: <HobbyList />,
}

function Tabs({ sections, current }: { sections: Section[]; current: SectionId }) {
  return (
    <TabRow>
      <nav aria-label="sections">
        {sections.map((section, i) => (
          <React.Fragment key={section.id}>
            {i > 0 && (
              <span className="sep" aria-hidden="true">
                |
              </span>
            )}
            {section.href.startsWith('/') ? (
              <Link
                href={section.href}
                scroll={false}
                onClick={rememberScroll}
                aria-current={section.id === current ? 'page' : undefined}
              >
                {section.label}
              </Link>
            ) : (
              <a href={section.href} target="_blank" rel="noopener noreferrer">
                {section.label}
              </a>
            )}
          </React.Fragment>
        ))}
      </nav>
    </TabRow>
  )
}

/** Intro and tabs, then one section's copy wrapped around its generated list. */
export function SectionPage({ current }: { current: SectionId }) {
  const intro = getIntro()
  const sections = getSections()
  const section = sections[current]

  return (
    <>
      <KeepScroll />
      <div className="intro">
        <div className="text">
          <CustomMDX source={intro.content} />
        </div>
        <Image
          src={intro.image}
          alt={intro.imageAlt}
          width={150}
          height={150}
          priority
        />
      </div>

      <Tabs sections={Object.values(sections)} current={current} />

      <section id={section.id}>
        {section.before && <CustomMDX source={section.before} />}
        {CONTENT[current]}
        {section.after && <CustomMDX source={section.after} />}
      </section>
    </>
  )
}

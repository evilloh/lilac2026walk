import { useEffect, useRef, useState } from 'react'
import type { Chapter } from '../content/chapters/types'

type ChapterSceneProps = {
  chapter: Chapter
  index: number
  isActive: boolean
  nextHref: string
  nextLabel: string
  nextAriaLabel: string
  videosPlaying: boolean
}

export function ChapterScene({
  chapter,
  index,
  isActive,
  nextHref,
  nextLabel,
  nextAriaLabel,
  videosPlaying,
}: ChapterSceneProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const stickyRef = useRef<HTMLDivElement | null>(null)
  const copyRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const paragraphCount = Math.max(chapter.paragraphs.length, 1)
  const [activeParagraph, setActiveParagraph] = useState(0)
  const [albumProgress, setAlbumProgress] = useState(0)
  const [mobileLayout, setMobileLayout] = useState(() =>
    window.matchMedia('(max-width: 700px)').matches,
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 700px)')
    const updateLayout = () => setMobileLayout(mediaQuery.matches)
    mediaQuery.addEventListener('change', updateLayout)
    return () => mediaQuery.removeEventListener('change', updateLayout)
  }, [])

  const batchSize = mobileLayout ? 1 : 3
  const activeBatch = Math.floor(activeParagraph / batchSize)
  const batches = Array.from(
    { length: Math.ceil(paragraphCount / batchSize) },
    (_, index) =>
      chapter.paragraphs.slice(
        index * batchSize,
        (index + 1) * batchSize,
      ),
  )
  const Title = index === 0 ? 'h2' : 'h3'

  useEffect(() => {
    const section = sectionRef.current
    const sticky = stickyRef.current
    if (!section || !sticky) return

    const updateActiveParagraph = () => {
      const sectionBounds = section.getBoundingClientRect()
      const scrollableHeight = Math.max(
        1,
        sectionBounds.height - sticky.getBoundingClientRect().height,
      )
      const stepHeight = scrollableHeight / paragraphCount
      const distanceScrolled = Math.max(0, -sectionBounds.top)
      const nextParagraph = Math.min(
        paragraphCount - 1,
        Math.floor(distanceScrolled / stepHeight),
      )
      setAlbumProgress(
        Math.min(1, Math.max(0, distanceScrolled / scrollableHeight)),
      )

      setActiveParagraph((current) =>
        current === nextParagraph ? current : nextParagraph,
      )
    }

    updateActiveParagraph()
    window.addEventListener('scroll', updateActiveParagraph, { passive: true })
    window.addEventListener('resize', updateActiveParagraph)
    return () => {
      window.removeEventListener('scroll', updateActiveParagraph)
      window.removeEventListener('resize', updateActiveParagraph)
    }
  }, [paragraphCount])

  useEffect(() => {
    if (copyRef.current) copyRef.current.scrollTop = 0
  }, [activeBatch])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (videosPlaying) {
      void video.play().catch(() => undefined)
    } else {
      video.pause()
    }
  }, [isActive, videosPlaying])

  return (
    <section
      className={`chapter chapter--${chapter.alignment}${isActive ? ' is-active' : ''}`}
      data-chapter-index={index}
      id={`chapter-${chapter.number}`}
      ref={sectionRef}
      style={{ height: `${100 + paragraphCount * 55}svh` }}
      aria-labelledby={`chapter-title-${chapter.number}`}
    >
      <div
        className={`chapter__sticky${
          chapter.photoAlbum &&
          albumProgress >= 0.78 &&
          albumProgress < 0.94
            ? ' has-photo-album'
            : ''
        }`}
        ref={stickyRef}
      >
        <div className="chapter__frame" aria-hidden="true">
          {isActive && (
            <video
              autoPlay={videosPlaying}
              className="chapter__video"
              loop
              muted
              playsInline
              preload="metadata"
              ref={videoRef}
              src={chapter.video}
            />
          )}
        </div>
        <div className="chapter__shade" aria-hidden="true" />
        {chapter.photoAlbum && (
          <div className="chapter-photo-album" aria-live="polite">
            {chapter.photoAlbum.map((photo, photoIndex) => {
              const isVisible =
                (photoIndex === 0 &&
                  albumProgress >= 0.78 &&
                  albumProgress < 0.86) ||
                (photoIndex === 1 &&
                  albumProgress >= 0.86 &&
                  albumProgress < 0.94)

              return (
                <figure
                  className={`chapter-photo-album__photo${
                    isVisible ? ' is-visible' : ''
                  }`}
                  key={photo.src}
                >
                  <img src={photo.src} alt={photo.alt} />
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              )
            })}
          </div>
        )}

        <div className="chapter__copy" ref={copyRef}>
          {chapter.kicker && (
            <p className="chapter__kicker">
              <span className="chapter__kicker-line" aria-hidden="true" />
              {chapter.kicker}
            </p>
          )}
          <Title
            className="chapter__title"
            id={`chapter-title-${chapter.number}`}
          >
            {chapter.title}
          </Title>
          {chapter.subtitle && (
            <p className="chapter__subtitle">{chapter.subtitle}</p>
          )}
          <div className="chapter__description" aria-live="polite">
            {batches.map((batch, batchIndex) => {
              const isCurrentBatch = batchIndex === activeBatch
              const isPreviousBatch = batchIndex === activeBatch - 1
              if (!isCurrentBatch && !isPreviousBatch) return null

              const visibleParagraphCount = isCurrentBatch
                ? (activeParagraph % batchSize) + 1
                : batch.length

              return (
                <div
                  aria-hidden={!isCurrentBatch}
                  className={`chapter__paragraph-group${isCurrentBatch ? ' is-visible' : ''}`}
                  key={batchIndex}
                >
                  {batch
                    .slice(0, visibleParagraphCount)
                    .map((paragraph, paragraphIndex) => {
                      const key = `${chapter.number}-${batchIndex * 3 + paragraphIndex}`

                      if (
                        typeof paragraph === 'object' &&
                        !Array.isArray(paragraph) &&
                        paragraph.type === 'spoiler'
                      ) {
                        return (
                          <details className="chapter__spoiler" key={key}>
                            <summary>{paragraph.summary}</summary>
                            <p>{paragraph.text}</p>
                          </details>
                        )
                      }

                      if (typeof paragraph === 'string') {
                        return (
                          <p className="chapter__paragraph" key={key}>
                            {paragraph}
                          </p>
                        )
                      }

                      if (!Array.isArray(paragraph)) return null

                      return (
                        <p className="chapter__paragraph" key={key}>
                          {paragraph.map((segment, segmentIndex) =>
                            typeof segment === 'string' ? (
                              segment
                            ) : (
                              <a
                                className="chapter__inline-link"
                                href={segment.href}
                                key={segmentIndex}
                                rel="noopener noreferrer"
                                target="_blank"
                              >
                                {segment.text}
                              </a>
                            ),
                          )}
                        </p>
                      )
                    })}
                </div>
              )
            })}
          </div>
        </div>

        {activeParagraph === chapter.paragraphs.length - 1 && (
          <a
            className="chapter__next"
            href={nextHref}
            aria-label={nextAriaLabel}
          >
            <span>{nextLabel}</span>
            <span aria-hidden="true">↓</span>
          </a>
        )}
        <span className="chapter__index" aria-hidden="true">
          {chapter.number}
        </span>
      </div>
    </section>
  )
}

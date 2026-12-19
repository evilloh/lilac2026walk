import { useEffect, useLayoutEffect, useState } from 'react'
import { chapters } from './content/chapters'
import { introWords } from './content/intro'
import { ChapterScene } from './components/ChapterScene'
import { Intro } from './components/Intro'
import './App.css'

function App() {
  const [revealedWords, setRevealedWords] = useState(0)
  const [activeChapter, setActiveChapter] = useState(-1)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [chapterNavigationUnlocked, setChapterNavigationUnlocked] = useState(
    () => /^#(chapter-|outro)/.test(window.location.hash),
  )
  const [videosPlaying, setVideosPlaying] = useState(
    () => window.localStorage.getItem('chapter-videos-paused') !== 'true',
  )
  const introComplete = revealedWords === introWords.length
  const lilacWinnerVideoUrl =
    'https://drive.google.com/file/d/1hq44_YVjErSwtPmMV3tOgO0iCt_LREcN/preview'

  useLayoutEffect(() => {
    const shouldLock = !introComplete && !chapterNavigationUnlocked
    document.body.classList.toggle('intro-locked', shouldLock)
    document.documentElement.classList.toggle('intro-locked', shouldLock)
    return () => {
      document.body.classList.remove('intro-locked')
      document.documentElement.classList.remove('intro-locked')
    }
  }, [chapterNavigationUnlocked, introComplete])

  useEffect(() => {
    const updateNavigationUnlock = () => {
      setChapterNavigationUnlocked(
        /^#(chapter-|outro)/.test(window.location.hash),
      )
    }

    window.addEventListener('hashchange', updateNavigationUnlock)
    return () => window.removeEventListener('hashchange', updateNavigationUnlock)
  }, [])

  useEffect(() => {
    if (!/^#(chapter-|outro)/.test(window.location.hash)) return

    const frame = window.requestAnimationFrame(() => {
      document
        .querySelector(window.location.hash)
        ?.scrollIntoView({ block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [])

  const toggleVideos = () => {
    setVideosPlaying((isPlaying) => {
      const nextIsPlaying = !isPlaying
      window.localStorage.setItem(
        'chapter-videos-paused',
        String(!nextIsPlaying),
      )
      return nextIsPlaying
    })
  }

  const revealIntro = () => {
    if (!introComplete) {
      setRevealedWords((count) => Math.min(count + 1, introWords.length))
    }
  }

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('[data-chapter-index]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveChapter(Number(entry.target.getAttribute('data-chapter-index')))
          }
        })
      },
      { rootMargin: '-30% 0px -30% 0px', threshold: 0 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const updateProgress = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const progress =
        scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0
      setScrollProgress(Math.min(100, Math.max(0, progress)))
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [])

  return (
    <>
      {introComplete && (
        <a className="skip-link" href="#chapter-01">
          Skip to the walk
        </a>
      )}

      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Back to the beginning">
          <span>THE BIG WALK</span>
        </a>
        <details className="chapter-index">
          <summary className="header-link">
            Seven scenes <span aria-hidden="true">↘</span>
          </summary>
          <nav className="chapter-index__menu" aria-label="Chapter index">
            {chapters.map((chapter) => (
              <a
                href={`#chapter-${chapter.number}`}
                key={chapter.number}
                onClick={(event) => {
                  setChapterNavigationUnlocked(true)
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open =
                    false
                }}
              >
                <span>{chapter.number}</span>
                {chapter.title}
              </a>
            ))}
          </nav>
        </details>
        <button
          className="video-toggle"
          type="button"
          onClick={toggleVideos}
          aria-label={videosPlaying ? 'Pause chapter videos' : 'Play chapter videos'}
          aria-pressed={!videosPlaying}
          title={videosPlaying ? 'Pause videos' : 'Play videos'}
        >
          <span aria-hidden="true">{videosPlaying ? 'Ⅱ' : '▶'}</span>
        </button>
        <span className="chapter-count" aria-live="polite">
          {String(activeChapter + 1).padStart(2, '0')}
          <span className="chapter-count__divider"> / </span>
          {String(chapters.length).padStart(2, '0')}
        </span>
        <div
          className="scroll-progress"
          role="progressbar"
          aria-label="Page progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(scrollProgress)}
        >
          <span style={{ transform: `scaleX(${scrollProgress / 100})` }} />
        </div>
      </header>

      <main id="top">
        <Intro onReveal={revealIntro} revealedWords={revealedWords} />

        {chapters.map((chapter, index) => {
          const nextChapter = chapters[index + 1]

          return (
            <ChapterScene
              chapter={chapter}
              index={index}
              isActive={index === activeChapter}
              key={chapter.number}
              nextAriaLabel={
                nextChapter
                  ? `Go to chapter ${nextChapter.number}`
                  : 'Go to the end of the walk'
              }
              nextHref={nextChapter ? `#chapter-${nextChapter.number}` : '#outro'}
              nextLabel={nextChapter ? 'Keep walking' : 'The end'}
              videosPlaying={videosPlaying}
            />
          )
        })}

        <footer className="outro" id="outro">
          <p className="outro__eyebrow">Lilac Winner 2026</p>
          <p className="outro__title">Big Walk</p>
          <p className="outro__description">
            The Lilac winner was going to be Timberborn guys, but after making
            this video, watching HOURS AND HOURS OVER AND OVER of us playing I
            can feel that the love and warmth coming from my Lillafriends is
            more real than the one from the criceti&apos;s. I didn&apos;t cry
            when I finished another map, I did when I was putting together the
            memories of my pals when they disappear in the light... well,
            let&apos;s not spoil the fun guys, enjoy the video for the Lilac
            Winner 2026.
          </p>
          <div className="outro__video">
            <iframe
              allow="autoplay; fullscreen"
              allowFullScreen
              loading="lazy"
              src={lilacWinnerVideoUrl}
              title="Lilac Winner 2026 video"
            />
          </div>
          <a className="outro__link" href="#top">
            Start again <span aria-hidden="true">↗</span>
          </a>
          <span className="outro__signature">THE BIG WALK · 2026</span>
        </footer>
        <section className="bigolo-dedication" aria-labelledby="bigolo-title">
          <p className="bigolo-dedication__title" id="bigolo-title">
            Dedicato a Bigolo, il migliore compagno di walk che potevo chiedere
          </p>
          <video
            controls
            preload="metadata"
            src="/videos/bigolo.MP4"
          >
            Your browser does not support embedded video.
          </video>
        </section>
      </main>
    </>
  )
}

export default App

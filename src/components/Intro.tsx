import { useRef } from 'react'
import type { TouchEvent, WheelEvent } from 'react'
import styled, { keyframes } from 'styled-components'
import { introWords } from '../content/intro'

type IntroProps = {
  revealedWords: number
  onReveal: () => void
}

const wordStomp = keyframes`
  0% {
    transform: scale(3);
    filter: blur(8px);
    opacity: 0;
  }
  48% {
    transform: scale(1.3);
    filter: blur(0);
    opacity: 0.8;
  }
  66% {
    transform: scale(0.82, 0.9);
    opacity: 1;
  }
  82% {
    transform: scale(1.1, 0.94);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
`

const fadeInUp = keyframes`
  from {
    transform: translateY(28px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
`

const IntroSection = styled.section<{ $complete: boolean }>`
  position: relative;
  display: flex;
  min-height: 100svh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 100px 24px;
  isolation: isolate;
  cursor: ${({ $complete }) => ($complete ? 'default' : 'pointer')};
  background:
    radial-gradient(ellipse at 50% 56%, rgb(91 96 69 / 25%), transparent 48%),
    #171816;
  color: var(--paper);
  text-align: center;

  @media (max-width: 700px) {
    height: 100svh;
    min-height: 100svh;
    justify-content: stretch;
    padding: 64px 12px clamp(120px, 18svh, 160px);
  }
`

const Grain = styled.div`
  position: absolute;
  z-index: -1;
  inset: 0;
  background-image:
    linear-gradient(rgb(245 243 234 / 3%) 1px, transparent 1px),
    linear-gradient(90deg, rgb(245 243 234 / 3%) 1px, transparent 1px);
  background-position: center;
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse at center, black, transparent 76%);
`

const Title = styled.h1`
  display: grid;
  width: min(100%, 1100px);
  height: min(72svh, 900px);
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: repeat(3, minmax(0, 1fr));
  align-items: center;
  justify-items: center;
  margin: 0;
  color: var(--paper);
  font-family: Inter, 'Helvetica Neue', Arial, sans-serif;
  font-size: clamp(4.5rem, min(26vh, 21vw), 16rem);
  font-weight: 800;
  letter-spacing: -0.075em;
  line-height: 0.78;
  white-space: nowrap;

  @media (max-width: 700px) {
    width: 100%;
    height: auto;
    min-height: 0;
    flex: 1;
    font-size: clamp(4rem, min(26svh, 27vw), 12rem);
  }
`

const Word = styled.span`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  transform-origin: center;
  animation: ${wordStomp} 700ms cubic-bezier(0.2, 0.75, 0.25, 1) both;
`

const WordText = styled.span`
  display: inline-block;
`

const Eyebrow = styled.p`
  margin: 24px 0 0;
  color: var(--acid);
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.19em;
  text-transform: uppercase;
  animation: ${fadeInUp} 800ms cubic-bezier(0.2, 0.7, 0.25, 1) 950ms both;

  @media (max-width: 700px) {
    position: absolute;
    right: 12px;
    bottom: clamp(72px, 12svh, 100px);
    left: 12px;
    margin: 0;
    font-size: 0.56rem;
    letter-spacing: 0.14em;
  }

  @media (prefers-reduced-motion: reduce) {
    animation-delay: 0ms;
  }
`

const Prompt = styled.p`
  margin: 22px 0 0;
  color: rgb(245 243 234 / 58%);
  font-size: 0.66rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  animation: ${fadeInUp} 800ms cubic-bezier(0.2, 0.7, 0.25, 1) 1500ms both;

  @media (max-width: 700px) {
    position: absolute;
    right: 12px;
    bottom: calc(24px + env(safe-area-inset-bottom, 0px));
    left: 12px;
    margin: 0;
    font-size: 0.6rem;
  }

  @media (prefers-reduced-motion: reduce) {
    animation-delay: 0ms;
  }
`

const Index = styled.span`
  position: absolute;
  bottom: clamp(32px, 5vh, 58px);
  left: clamp(24px, 5vw, 76px);
  color: rgb(245 243 234 / 58%);
  font-size: 0.58rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.15em;

  @media (max-width: 700px) {
    bottom: calc(24px + env(safe-area-inset-bottom, 0px));
    left: 18px;
    font-size: 0.48rem;
    letter-spacing: 0.1em;
  }
`

export function Intro({ revealedWords, onReveal }: IntroProps) {
  const isComplete = revealedWords === introWords.length
  const lastWheelReveal = useRef(0)
  const touchStartY = useRef<number | null>(null)

  const revealOnWheel = (event: WheelEvent<HTMLElement>) => {
    if (isComplete || event.deltaY <= 0) return

    const now = Date.now()
    if (now - lastWheelReveal.current < 600) return
    lastWheelReveal.current = now
    onReveal()
  }

  const startTouch = (event: TouchEvent<HTMLElement>) => {
    touchStartY.current = event.touches[0]?.clientY ?? null
  }

  const finishTouch = (event: TouchEvent<HTMLElement>) => {
    const startY = touchStartY.current
    const endY = event.changedTouches[0]?.clientY
    touchStartY.current = null

    if (!isComplete && startY !== null && endY !== undefined && startY - endY > 48) {
      onReveal()
    }
  }

  return (
    <IntroSection
      $complete={isComplete}
      aria-labelledby="intro-title"
      onClick={onReveal}
      onTouchCancel={() => {
        touchStartY.current = null
      }}
      onTouchEnd={finishTouch}
      onTouchStart={startTouch}
      onWheel={revealOnWheel}
    >
      <Grain aria-hidden="true" />
      <Title id="intro-title" aria-live="polite" aria-atomic="true">
        {introWords.slice(0, revealedWords).map((word) => (
          <Word key={word}>
            <WordText>{word}</WordText>
          </Word>
        ))}
      </Title>
      {isComplete && (
        <>
          <Eyebrow>It's not what you think</Eyebrow>
          <Prompt>Scroll to continue</Prompt>
        </>
      )}
      <Index aria-hidden="true">00 — 07</Index>
    </IntroSection>
  )
}

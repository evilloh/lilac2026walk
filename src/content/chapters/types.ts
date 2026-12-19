export type SpoilerParagraph = {
  type: 'spoiler'
  summary: string
  text: string
}

export type ChapterParagraph =
  | string
  | Array<string | { text: string; href: string }>
  | SpoilerParagraph

export type ChapterPhoto = {
  src: string
  alt: string
  caption: string
}

export type Chapter = {
  number: string
  kicker?: string
  title: string
  subtitle?: string
  paragraphs: ChapterParagraph[]
  video: string
  alignment: 'left' | 'right'
  photoAlbum?: ChapterPhoto[]
}

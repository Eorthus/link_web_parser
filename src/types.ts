export enum MediaEnum {
  IMAGE = 'image',
  VIDEO = 'video',
  ALL = 'all'
}

export type MediaType = `${MediaEnum}`

export type MediaItem = {
  url: string
  type: MediaType
  alt?: string
}

export type ExtractMediaMessage = {
  action: 'extractMedia'
}

export type MediaResultMessage = {
  action: 'mediaResult'
  items: MediaItem[]
}
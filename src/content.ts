import type { MediaItem, MediaResultMessage } from './types'

function isValidUrl(url: string): boolean {
  return !!url && !url.startsWith('data:') && !url.startsWith('blob:')
}

function extractMedia(): MediaItem[] {
  const items: MediaItem[] = []
  const seen = new Set<string>()

  document.querySelectorAll('img').forEach((img) => {
    const url = img.src || img.getAttribute('data-src') || ''
    if (isValidUrl(url) && !seen.has(url)) {
      seen.add(url)
      items.push({ url, type: 'image', alt: img.alt || undefined })
    }
  })

  document.querySelectorAll('video').forEach((video) => {
    if (isValidUrl(video.src) && !seen.has(video.src)) {
      seen.add(video.src)
      items.push({ url: video.src, type: 'video' })
    }
    video.querySelectorAll('source').forEach((source) => {
      if (isValidUrl(source.src) && !seen.has(source.src)) {
        seen.add(source.src)
        items.push({ url: source.src, type: 'video' })
      }
    })
  })

  document.querySelectorAll('a[href]').forEach((a) => {
    const href = (a as HTMLAnchorElement).href
    if (isValidUrl(href) && /\.mp4(\?.*)?$/i.test(href) && !seen.has(href)) {
      seen.add(href)
      items.push({ url: href, type: 'video' })
    }
  })

  return items
}

chrome.runtime.onMessage.addListener(
  (message: { action: string }, _sender: chrome.runtime.MessageSender, sendResponse: (r: MediaResultMessage) => void) => {
    if (message.action === 'extractMedia') {
      sendResponse({ action: 'mediaResult', items: extractMedia() })
    }
    return true
  }
)
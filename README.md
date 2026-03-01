# Media Link Extractor

Chrome extension (Manifest V3) that scans the current page and collects all media links — images and videos.

## Stack

- **TypeScript** — strict mode
- **Vue 3** — Composition API + `<script setup>`
- **Vite** + `@crxjs/vite-plugin` — build and extension bundling
- **Tailwind CSS** — styling

## Features

- Scans `<img>`, `<video>`, `<source>` tags and `<a href="*.mp4">` links
- Filters by type: All / Images / Videos
- Search by URL
- **Copy all** — copies all filtered links to clipboard
- Copy individual link on hover
- Skips `data:` and `blob:` URLs

## Installation

```bash
npm install
npm run build
```

Then in Chrome:
1. Go to `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked** → select the `dist/` folder
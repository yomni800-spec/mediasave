# MediaSave

A clean, modern, mobile-first web tool for previewing and downloading direct public media files straight to your device's **Downloads** folder.

## Features

- **Premium Blue & White UI** — Mobile-first responsive design with rounded buttons and smooth interactions.
- **Paste Link & URL Validation** — Clipboard paste support with manual fallback and clear error messages.
- **Real Direct Media Preview & Download** — Supports direct public **Video** (`.mp4`, `.webm`, `.ogg`, `.mov`), **Audio** (`.mp3`, `.wav`, `.m4a`, `.aac`, `.oga`), and **Image** (`.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`) URLs with live preview, blob download (with file size notification), and an **Open Direct Link** fallback if a remote server restricts CORS.
- **No Demo Mode / No Scraping** — Does not show fake/demo preview options or scrape YouTube, Instagram, or Facebook without an official authorized API.
- **Accessible Extras** — FAQ accordion, mobile navigation drawer, and About / Contact / Privacy Policy modals.

## Project Structure

```text
mediasave/
├── index.html          # Main page layout & semantic HTML
├── css/
│   └── styles.css      # Blue & white design system (mobile-first)
├── js/
│   ├── config.js       # Supported extensions, sample file & restricted hosts
│   └── app.js          # Validation, live preview & direct download logic
└── assets/
    └── youtube-preview.jpg  # Used as the real downloadable sample image file
```

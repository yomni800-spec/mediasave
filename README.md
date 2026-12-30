# MediaSave

A clean, modern, mobile-first frontend interface for previewing media links and downloading direct public media files.

## Features

- **Premium Blue & White UI** — Mobile-first responsive design with rounded buttons and smooth micro-interactions.
- **Paste Link & URL Validation** — Clipboard paste support with clear manual fallback and instant error feedback for invalid links.
- **Platform Detection** — Automatically detects **YouTube**, **Instagram**, and **Facebook** links (demo preview mode — no unauthorized scraping, DRM bypass, or fake downloads).
- **Direct Public Media Mode** — Paste a direct public `.mp4`, `.webm`, `.mp3`, `.wav`, `.jpg`, `.png`, etc. URL for live browser preview and real file download (when the remote server allows CORS; otherwise opens directly in a new tab).
- **Accessible Extras** — Smooth FAQ accordion, mobile navigation drawer, and About / Contact / Privacy Policy modals.

## Project Structure

```text
mediasave/
├── index.html          # Main page layout & semantic HTML
├── css/
│   └── styles.css      # Blue & white design system (mobile-first)
├── js/
│   ├── config.js       # Platform rules, extensions & demo metadata
│   └── app.js          # UI interactions, validation & direct download logic
└── assets/
    ├── youtube-preview.jpg
    ├── instagram-preview.jpg
    └── facebook-preview.jpg
```

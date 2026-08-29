# GrabSub — Frontend (React)

A complete React frontend for a link-paste subtitle/video/audio downloader (in the style of
DownSub + yt1d), built with Vite + Tailwind CSS + lucide-react.
This is **frontend only** — there is no backend/server here. See "What's real vs. simulated" below.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

To build for production:

```bash
npm run build
npm run preview
```

## What's included

- **Marketing site**: Home (link-paste hero), Tools, Pricing
- **Auth screens**: Login / Register (client-side only, no real backend)
- **Dashboard**: DownSub-style sidebar shell — Dashboard overview, and every tool below
- **Subtitle Downloader**: paste a link, pick languages, download SRT/VTT/TXT
- **Multiple Subtitles Downloader**: paste many links (one per line), batch results table
- **Playlist Subtitle Downloader**: paste a playlist link, select videos, bulk download
- **Video / Audio Downloader**: paste a link, choose format + quality/resolution
- **YouTube Restrictions Checker**: paste a link, see mock age/region/embed status
- **Translate Subtitle**: pick from 100+ languages, translate, export
- **Summarize Subtitle**: paste a link, get an AI-style bullet summary
- **Video / Audio to Subtitle**: upload your own file — this one is genuinely functional
  (real timed caption editor + real SRT/VTT/TXT export), no link needed
- **Chrome Extension / API Management / Preference / Settings** pages

## What's real vs. simulated

- **Real:** the "Video / Audio to Subtitle" upload tool — its caption editor and SRT/VTT/TXT
  export produce real files from whatever captions you type.
- **Simulated:** every link-paste tool (Subtitle Downloader, Multiple/Playlist Downloader,
  Media Downloader, Restrictions Checker, Translate, Summarize). Pasting a link doesn't call
  YouTube/Vimeo/etc. — it returns believable sample data after a short delay, so you can see and
  demo the full UX. Fetching real captions/media from a live third-party site requires a backend
  that talks to that platform's API within its terms of service; there is no such backend here.
- To wire this up for real, replace the `setTimeout(...)` mock inside `UrlFetchBox`'s `fetchIt()`
  and each tool's fetch/translate/summarize handler (all in `src/App.jsx`) with real API calls.

## Tech

React 18, Vite, Tailwind CSS (utility classes only, no plugins), lucide-react icons.
Single main component tree lives in `src/App.jsx`.

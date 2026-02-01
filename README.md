# Multi-Platform Live Viewers Overlay (Local)

Shows **total live viewers** across:
- YouTube (concurrent viewers)
- Kick (livestream viewers)
- TikTok LIVE (optional; unofficial connector)

Runs locally on your PC and provides a **browser overlay** for OBS.

## Requirements
- Node.js **18+** (recommended: latest LTS)

## Setup
1. Copy `.env.example` to `.env`
2. Fill in values:
   - `YOUTUBE_API_KEY`
   - `YOUTUBE_LIVE_VIDEO_ID` (the current live video ID from the YouTube live URL)
   - `KICK_CHANNEL`
   - `TIKTOK_UNIQUE_ID` (optional)

3. Install + run:
```bash
npm install
npm start
```

Or on Windows:
- double-click `start.bat`

## OBS
Add a **Browser Source**:
- URL: `http://localhost:17563/overlay`
- Width/Height: whatever fits your layout
- Background: transparent (default)

## Notes / Limitations
- YouTube `concurrentViewers` can be unavailable if the stream isn’t live, the ID is wrong, or YouTube doesn’t return the field.
- Kick endpoint used is a commonly working public endpoint; it may change over time.
- TikTok LIVE viewer counts are not reliably available via official APIs. This project uses an **optional** unofficial connector:
  - If you want TikTok support, run:
    ```bash
    npm i tiktok-live-connector
    ```
  - If you don't install it, TikTok will show an error / 0.

## Troubleshooting
- If the overlay shows 0:
  - confirm you set the correct live YouTube video ID
  - confirm your Kick channel name is correct
  - TikTok requires being LIVE + connector working

## Roadmap (easy improvements)
- Auto-detect current YouTube live video by channel ID/handle
- Better Kick integration via official API (if available)
- UI styling options (font size, badges, platform icons)

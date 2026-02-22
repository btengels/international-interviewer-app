# World Interview Explorer

A tablet-first app for interviewing people from around the world. Use it at conferences, at school, while traveling — anywhere you meet someone with a story to tell.

**Live at [international-interviewer-app.vercel.app](https://international-interviewer-app.vercel.app)**

## What It Does

Interview someone with 10 guided questions about their country and culture. The app saves their answers and photo, drops a pin on a world map, and builds a collection of interviews you can browse and revisit.

All data stays on your device. Nothing is uploaded to the cloud.

## How to Use It

1. Open the app on your tablet
2. Tap **+** to start a new interview
3. Pick the person's country from the searchable list
4. Take their photo (or skip it)
5. Walk through the 10 questions, typing their answers
6. Hit **Save** — a pin appears on the map and a card appears in the sidebar

Tap any pin on the map or any card in the sidebar to see the full interview. You can delete interviews from the detail view.

### Backing Up Your Data

Use **Export** and **Import** in the header to back up your interviews as a JSON file. This is important — if the browser cache gets cleared, your data is gone unless you have a backup.

- **Export** downloads all interviews as a timestamped JSON file
- **Import** loads a previously exported file and merges it with existing data (duplicates are skipped)

### Layout

- **Landscape**: map on the left, interview list on the right
- **Portrait**: map on top, interview list below

## Running Locally

```bash
npm install
npm run dev
```

To test on a tablet over local Wi-Fi:

```bash
npm run dev -- --host
# open http://<your-laptop-ip>:5173 on the tablet
```

## Tests

```bash
npm test
```

## Deploying

Deploy to Vercel (free tier) for a public URL that works on any device:

```bash
npx vercel
```

Or import the repo directly at [vercel.com](https://vercel.com). Every push to `main` auto-deploys.

On the tablet:
1. Open the Vercel URL in Safari or Chrome (not incognito)
2. Add to Home Screen so it launches like a native app
3. After the first load, the app works offline

## Privacy

All interview data and photos are stored in IndexedDB in the tablet's browser. Vercel (or any host) only serves the static app files. No interview data ever leaves the device unless you manually export it.

## Tech Stack

- React + TypeScript (Vite)
- Tailwind CSS (dark theme)
- react-simple-maps (interactive world map)
- IndexedDB via `idb` (local storage)
- PWA with offline support via `vite-plugin-pwa`

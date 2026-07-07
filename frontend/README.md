# Watch-Log Frontend

React + Vite + Tailwind CSS (npm package, v4) dashboard for the watch-log backend.

## Views

- **Live** — streams `GET /start` (SSE) into a scrolling feed with pause/resume,
  per-source filter chips, and stat tiles (events seen, logs/min, sources, errors).
- **Search** — `POST /search` over a time range (from/to or preset chips), results
  rendered in the same log feed.

## Run

```sh
cd frontend
npm install
npm run dev        # http://localhost:5173
```

The dev server proxies `/api/*` → `http://localhost:5000` (the Flask app from
docker-compose), so start the backend first:

```sh
sudo docker compose --env-file .env up --build -d
```

`npm run build` produces a static bundle in `dist/`.

## Design system

Design tokens live in `src/index.css` (`@theme` block). Component previews are in
`design-preview/*.html` and are synced to the **Watch-Log Design System** project
on claude.ai/design — each file's first-line `@dsCard` comment controls its card
group there.

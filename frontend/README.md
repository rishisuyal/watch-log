# Watch-Log Frontend

React + Vite + Tailwind CSS (npm package, v4) dashboard for the watch-log backend.

## Views

- **Live** — streams `GET /start` (SSE) into a scrolling feed with pause/resume,
  per-source filter chips, and stat tiles (events seen, logs/min, sources, errors).
- **Search** — `POST /search` over a time range (from/to or preset chips), results
  rendered in the same log feed.

## Run (single command, whole stack)

The frontend is a service in docker-compose — from the repo root:

```sh
docker compose --env-file .env up --build -d
```

then open **http://localhost:3000** (nginx serves the built app and proxies
`/api/*` → fastapi-app). FastAPI itself is on host port **5001** (5000 clashes with
macOS AirPlay).

## Run (dev server, hot reload)

```sh
cd frontend
npm install
npm run dev        # http://localhost:5173
```

The dev server proxies `/api/*` → `http://localhost:5001`; point it elsewhere
with `BACKEND_URL=http://host:port npm run dev`.

`npm run build` produces a static bundle in `dist/`.

## Design system

Design tokens live in `src/index.css` (`@theme` block). Component previews are in
`design-preview/*.html` and are synced to the **Watch-Log Design System** project
on claude.ai/design — each file's first-line `@dsCard` comment controls its card
group there.

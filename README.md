# DIE ANTWOORD

Original Framer pages (HTTrack) served via Vite. Scroll animations need the site as the **top-level** page (`/`), not inside an iframe.

## Structure

```
dieantwoord/
├── vite.config.js           # serves public/site at /
├── public/
│   ├── site/                # original HTML (index, about, lyrics…)
│   ├── framerusercontent.com/
│   └── cdn.jsdelivr.net/    # Lenis smooth scroll
└── src/                     # Vite/React shell only
```

## Run

```bash
npm install
npm run dev
```

Open **http://127.0.0.1:5173/** — Lenis + Framer scroll run here.

## Live

```bash
npm run build
```

Upload the `dist/` folder (root `index.html` is the Framer home page).

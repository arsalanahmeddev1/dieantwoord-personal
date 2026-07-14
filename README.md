# DIE ANTWOORD (React)

Same Framer design as the copied site — HTML files are unchanged. React only routes them.

## Structure

```
dieantwoord/
├── src/
│   ├── App.jsx              # React Router
│   ├── main.jsx
│   ├── sitePages.js         # maps routes → HTML files
│   └── components/
│       └── SiteFrame.jsx    # loads original HTML 1:1
├── public/
│   ├── site/                # original .html pages (DO NOT redesign)
│   ├── framerusercontent.com/
│   └── cdn.jsdelivr.net/
└── package.json
```

## Run

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5173/

## Live

```bash
npm run build
```

Upload the `dist/` folder only.

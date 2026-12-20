# My Portfolio

A React + TypeScript portfolio with a 1990s terminal-inspired design and a small Node.js contact API.

## Run locally

```powershell
npm install
npm run dev
```

Open the local address printed by Vite. The development server proxies `/api` requests to the Node API on port 3001.

## Production build

```powershell
npm run build
npm start
```

The Node server serves the built `dist` files and the contact API. Set `PORT` to change its port.

## Personalize

- Edit the archive routes and virtual files in `src/archive.tsx`, portfolio data in `src/portfolio.ts`, and document layouts in `src/ArchiveDocuments.tsx`.
- Update the downloadable CV in `src/assets/PERSONNEL_CV.PDF`.
- Adjust colors, typography, and layout in `src/styles.css`.
- Communications links directly to the visitor's email client.

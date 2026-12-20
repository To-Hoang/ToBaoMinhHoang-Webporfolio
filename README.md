# My Portfolio

A React + TypeScript portfolio with a 1990s terminal-inspired design. The production site is a static build and can be hosted on GitHub Pages.

## Run locally

```sh
npm install
npm run dev
```

Open the local address printed by Vite.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and deploys the site whenever changes are pushed to `main`. In the repository settings, open **Pages** and set the build and deployment source to **GitHub Actions**. The site will then be available at `https://<owner>.github.io/ToBaoMinhHoang-Webporfolio/`.

To build locally, run `npm run build`; the static output is written to `dist`. `npm start` runs the optional Node server for local hosting and API development.

## Personalize

- Edit the archive routes and virtual files in `src/archive.tsx`, portfolio data in `src/portfolio.ts`, and document layouts in `src/ArchiveDocuments.tsx`.
- Update the downloadable CV in `src/assets/PERSONNEL_CV.PDF`.
- Adjust colors, typography, and layout in `src/styles.css`.
- Communications links directly to the visitor's email client, so it works without a server-side contact service.

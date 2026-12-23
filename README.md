# Manoj N · Full-stack portfolio

[Live portfolio](https://manojrex.netlify.app/) · [Explore the project lab](https://manojrex.netlify.app/lab/)

React, TypeScript and esbuild power a static portfolio with animated canvas lighting, keyboard-accessible project details, a research timeline and a searchable library of 42 utilities.

## Run locally

Use Node.js 24 and Python 3. Run these commands from the repository root.

```sh
npm ci
npm run check
npm test
npm run build
python3 -m http.server 8080 --directory work/netlify
```

Open http://localhost:8080. Rebuild after changes. Deploy the contents of work/netlify at the site root.

## Edit the site

- Update biography, links, projects and credentials in app/folio/profile.ts.
- Edit the portrait and concept illustrations in public/media.
- Adjust layout in app/folio.css and animation in app/folio/Motion.tsx.
- Pipeline and Triage use sample data and optional local browser storage. Ledger processes CSV data in the browser.
- The contact form prepares a draft for the visitor to review and send through email or Gmail.

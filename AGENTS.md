# FilePetal maintenance guide

FilePetal is a static, browser-only utility site for PDF, image, document and application-photo work. English and Hindi routes are generated at build time.

## Development

- Use Node.js 26 and `npm ci`.
- Run `npm run build` followed by `node verify-pages.mjs`.
- Do not commit `dist`, `.qa`, credentials, local paths or private research notes.
- `src/catalog.ts` defines tools and navigation. `src/countries.ts`, `src/exams.ts` and `src/lessons.ts` define public application guidance. `src/seo.ts` defines metadata.
- Keep browser processing local. Do not add analytics, uploads, accounts or third-party processing without an explicit product decision.

## Publishing

Push reviewed changes to `main`. `.github/workflows/pages.yml` builds, runs the route checks and publishes `dist` to GitHub Pages. The public origin is `https://filepetal.online`; keep `public/CNAME` in place.

For a content release, prepend the date and affected slugs to `search-releases.mjs` for honest sitemap dates. After deployment, `node submit-indexnow.mjs --submit` sends the newest group in both languages. Skip notifications for unchanged content and repeat builds.

## Content accuracy

Government sizes and dates are reference guidance. Preserve the source URL and checked date for every update. Recheck official pages before changing an exam or passport preset. Do not claim that a generated file guarantees acceptance.

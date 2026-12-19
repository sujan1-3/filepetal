# FilePetal

[FilePetal](https://filepetal.online/) lets you edit PDFs, resize images and prepare application documents in your browser. Files stay on your device. No account is needed.

## Pick a task

| What you need | English | हिन्दी |
| --- | --- | --- |
| A photo under a size limit | [Compress a photo to 50 KB](https://filepetal.online/compress-image/#kb=50) | [फ़ोटो 50 KB तक छोटी करें](https://filepetal.online/hi/compress-image/#kb=50) |
| A signature that fits a form | [Resize a signature](https://filepetal.online/signature-resizer/) | [हस्ताक्षर का साइज़ बदलें](https://filepetal.online/hi/signature-resizer/) |
| A JPG above a minimum file size | [Increase JPG size in KB](https://filepetal.online/increase-image-size-in-kb/) | [फ़ोटो का साइज़ बढ़ाएँ](https://filepetal.online/hi/increase-image-size-in-kb/) |
| A smaller scan | [Compress a PDF to 200 KB](https://filepetal.online/compress-pdf/#kb=200) | [PDF को 200 KB तक छोटा करें](https://filepetal.online/hi/compress-pdf/#kb=200) |
| One PDF from multiple photos | [Combine images with a 1 MB limit](https://filepetal.online/images-to-pdf/#kb=1000) | [फ़ोटो से 1 MB की PDF बनाएँ](https://filepetal.online/hi/images-to-pdf/#kb=1000) |
| Photo and signature requirements | [Exam guides and sources](https://filepetal.online/exams/) | [परीक्षा के नियम देखें](https://filepetal.online/hi/exams/) |

Sharing instructions with a class or team? Set the dimensions and file limit, then select **Copy size link** or **QR**. The link contains only the public tool path and numeric size settings. Each person supplies their own file. The **Share page** button in the footer creates a link or a QR card for the public page without custom settings. QR codes are generated on your device.

The JPG size increaser can add blank JPEG comments to meet an exact byte count. Extra bytes do not restore lost image detail. Signature resizing only adds comments if the user enables it. Check the receiving site's requirements.

## Exam guides

Version 6 adds 36 exam and application guides, available in both languages. Read [the release procedure](./EXAM-RELEASES.md) for cycle-specific updates, public sources and publication windows. Open /exams/ to filter by location or available JPG preset. The exam maker works locally, preserves the whole signature image inside the selected frame, and withholds the download if the output is outside the configured range. Where official guidance only gives a maximum or no crop rule, the tool does not invent a requirement.

## Public discovery

FilePetal offers 47 tools and 3 forms in English and Hindi. Press `/` to find a tool. Search locally for a format pair, country, form or size limit. A link like `/compress-image/#kb=50` presets a public setting. The URL never contains the search query, filenames or file contents.

The four guides and their calculators are in `src/lessons.ts` and `src/Guides.tsx`. Keep matching titles in `utility-illustrations.mjs`. Page metadata comes from `src/seo.ts` for both static pages and client-side navigation.

Record significant content changes in `search-releases.mjs` before building. After publishing, `node submit-indexnow.mjs --check-all` verifies the sitemap, public proof and all 222 pages over HTTPS. Run `node submit-indexnow.mjs --submit` once per content release to notify IndexNow of just the latest group in both languages. The text file is an intentionally public ownership marker. A different host needs its own proof and release configuration. No search console credentials are needed by the site. A notification cannot guarantee indexing or traffic.

## Try it

- Choose a tool, select **Try a sample** where available and adjust the settings. Select the eye next to each result to zoom or turn pages.
- In **Studio**, use **Load sample pack** and **Prepare & check**. Download the ZIP to get a photo, signature, PDF and size report. Duplicate a row to make another version of the same file. Alter its name, dimensions or limit before running again.
- For a custom checklist, open **Paste size requirements**. Enter a short label, format and KB limit on each line. You can use Hindi numerals. Verify each detected setting before attaching files.

```text
Portrait: JPG 350 x 450, 50 KB
Signature: JPG 50 KB
Certificate: PDF 200 KB
```

## Run locally

With Node.js and npm installed, run the following commands from this folder. The build was tested on Node 26.13.1. Use the HTTP URL printed by Vite. Opening an HTML file directly cannot load the worker and route assets correctly.

```powershell
npm ci
npm run build
node verify-pages.mjs
npm run preview -- --open
```

The existing Windows checkout includes a build. Double-click **Open FilePetal.cmd** to run it. Press Ctrl+C in that window to stop the local server. The preview binds to the loopback interface.

## Scans, checks and privacy

Select **Choose next tool** to open a result in another compatible tool without writing a temporary file. For example, use Document scanner, OCR, then Check upload limits. Download any result you want to keep before leaving the current page. Clearing the workspace removes the selected files from that view.

- **Text and privacy** include English and Hindi OCR, PDF text search and export, PDF comparison, pixel redaction, and photo metadata removal. Recheck OCR numbers and masked areas. Keep the originals separately. Redaction produces a raster copy. A visual edit in the regular editor can leave the old text searchable.
- **Scan and print** include manual blank and duplicate review, spread splitting with cover options, two-stack interleaving, booklet layout, contact sheets and perspective correction.
- **Upload and conversion** include byte-checked PDF splitting, upload-rule checks and HEIC still-image conversion. No tool can confirm a third-party form will accept a document.
- OCR handles 20 selected pages per run. Review up to 240 pages for cleanup and up to 120 pages for comparison, redaction and booklets. Large images and long jobs depend on available browser memory. The OCR engine, language files and HEIC decoder are loaded when needed. Keep the entire built **ocr** directory on the same host.
- This repository contains the public source and the build workflow. Research and private planning notes are kept outside the public repository.

## Office conversion and forms

The homepage lists each tool or form once. Popular has eight shortcuts, followed by Exams & forms, PDF, Convert, Image and Scans. Each full category also includes its popular tools. The header menu has five groups. Direct links open the correct editing mode or export format. **Combine PDFs** can include individual pages made from photographs. **Merge PDF** joins PDFs. The page deletion workspace adds range selection and a reset button.

- PDF to Word and PDF to PPTX offer editable text and page-image layouts. PDF to Excel groups positioned text into rows and columns. Empty scans need OCR first. Check table boundaries, reading order and figures against the source.
- Word to PDF accepts DOCX. Original layout uses a local WebAssembly converter with a limited font set. Simplified text renders paragraphs through local browser fonts and supports Hindi. Inspect special characters. PPTX exports static slides. Excel uses saved visible cell values, paginates wide tables and can repeat headers. Workbooks should be recalculated before use.
- Forms contain public agency blanks in `public/blanks`. The editor prepares a flattened, unsigned print copy. The W-9 includes its instructions, DS-11 includes application pages 5 and 6, and 1099-MISC includes the recipient's Copy B and instructions on pages 4 and 5. No online filing service is provided. Check for agency revisions before using the forms. Recheck page and field mappings when updating blanks.
- Official sources are [IRS W-9](https://www.irs.gov/forms-pubs/about-form-w-9), [IRS 1099-MISC](https://www.irs.gov/forms-pubs/about-form-1099-misc) and [State Department passport forms](https://travel.state.gov/en/passports/apply/help/forms.html). Form fields are in English. Navigation and guidance are available in English and Hindi.
- The browser test `node v4-acceptance.mjs` verifies Office files in both directions, mixed-file combination, editor modes, page ranges, JPG and PNG outputs, government print copies and mobile pages.

## Passport photos and PDF editing

The 15 country and region guides cover 26 application routes. Eight offer targeted JPG export and seven offer printable sheets. Five check original files and six explain professional photo requirements. Verify the official links before applying. Review the rules whenever a government changes its application portal.

- Open Passport & visa photo and choose the issuing country and application. Select Try a sample where available. Drag to reposition. On supported presets choose Fit head in two taps, mark the top of the head and the chin, then adjust the eye guide. Calculations are based on the points you select. FilePetal cannot verify identity, pose, photo age, background or acceptance. Print PDFs at 100% on the stated paper and measure with a ruler. No face retouching or background replacement is performed.
- Open Edit PDF and click a text line or search for it. Direct editing is available for unambiguous horizontal text with supported font encodings, widths and characters. The embedded font is reused, and a slightly longer replacement may be horizontally fitted. Very long text, missing glyphs, text in scans and complex layouts can require the visual option or the original source document.
- A visual replacement covers existing material with a new image. The text under it can remain searchable. Do not use this to redact private information. Drawing a signature creates a graphic. It does not sign the file cryptographically. Any edit can invalidate a digital signature.
- Apply each edit before changing page or tool. The undo history is limited by size. Choose Finish PDF, review the result and save a copy. Page numbering and watermarking are separate tools for repeated changes across page ranges.

## Project map

| Area | Files |
| --- | --- |
| Navigation, search, language and routes | `src/App.tsx`, `src/catalog.ts` |
| Upload controls, output preview, keyboard dialogs, tool settings and guides | `src/ui.tsx`, `src/Workspace.tsx`, `src/Guide.tsx` |
| Government rules, original file checks, framing and measured PDF sheets | `src/countries.ts`, `src/Passport.tsx`, `src/print.ts` |
| PDF text, visual overlays and multi-page stamps | `src/Editor.tsx`, `src/editCanvas.ts`, `src/textEdit.ts`, `src/PdfPro.tsx`, `src/stamps.ts` |
| Localized image sitemap and artwork | `generate.mjs`, `utility-illustrations.mjs` |
| Scan and privacy workspaces | `src/Lab.tsx`, `src/Workbench.tsx`, `src/LabSettings.tsx`, `src/CanvasView.tsx` |
| Processing and verification | `src/labCore.ts`, `src/readTools.ts`, `src/paperTools.ts`, `src/photoTools.ts`, `src/check.ts` |
| In-memory image processing and ZIP export | `src/engine.ts` |
| PDF handling, rendering and compression | `src/pdf.ts` |
| Rule parsing, reusable settings and pack reports | `src/Studio.tsx` |
| Visuals | `public/`, `src/style.css`, `src/work.css` |
| Build-time page generation, local PDF resources and licensing | `generate.mjs` |

## Privacy and limits

Processing runs in the browser. The host receives normal page and asset requests, which can reveal the tool being used. This build has no analytics, accounts, payment collection or third-party processing. Favorite IDs and explicitly saved Studio names, settings and labels use local storage. Use generic labels. Clear the workspace on shared devices and remove downloads separately. Some original documents may retain identifying metadata. This is not a redaction service.

- The batch limit is 30 files or 120 MB, whichever comes first. Input image decoding is limited to 48 megapixels. Output canvases allow up to 24 megapixels and 10,000 pixels per side. Lower-memory devices may need smaller jobs.
- Use unlocked PDFs. Compressing a PDF can turn pages into pictures and remove searchable text, forms and links. Changing a PDF may invalidate signatures. The tool keeps the original if a new copy would be bigger. Use original signed documents where required.
- Per job, compress up to 80 pages per document, organize up to 120, convert up to 100 pages to images or split up to 150 individual pages. PDF image export caps the long edge at 3,600 pixels.
- Studio checks supported file sizes and creates exact-pixel JPGs using a centre crop. A KB is 1,000 bytes. It rejects results outside a supplied range. It cannot certify that a portal will accept an image, confirm identity or check a document's legal validity.
- Billing is off. There is no background upload, hidden file storage or generative AI call. A connection may be needed to load the site and lazy-loaded PDF code.

## Verification and hosting

`node verify-pages.mjs` checks the built English and Hindi pages. For the browser suite, install Playwright locally as an optional test dependency with `npm install --no-save --package-lock=false playwright`, install Chromium with `npx playwright install chromium` and run `node acceptance.mjs`, `node pro-acceptance.mjs`, `node v3-acceptance.mjs`, `node v4-acceptance.mjs` , `node v5-acceptance.mjs` and `node v6-acceptance.mjs`. You can use an existing browser executable by setting BROWSER_PATH. The tests use generated fixtures and save local screenshots in the ignored .qa directory.

The static site lives at the host root. Serve index.html in each directory and serve .mjs files as JavaScript. Retain all PDF reader resources and licenses. The GitHub Pages workflow builds and publishes on every push to `main`. It sets `PUBLIC_ORIGIN=https://filepetal.online`, verifies all generated routes, and deploys the `dist` directory. The custom domain is stored in `public/CNAME`. Recheck indexing and host access separately after a release.

## Directory and output checks

- Add tools to the catalog and to one category in `src/directoryGroups.ts`. The category determines the tint in the directory, search, picker and page heading. Check its links in `src/Related.tsx`.
- The centimetre resizer rounds cm × DPI ÷ 2.54 to whole pixels and marks both JPEG density fields in dots per inch. Print at actual size in a viewer that honours DPI.
- Size results use the saved blob's byte count. A KB is 1,000 bytes, with the existing conservative 1,024-byte minimum on exam presets. A passing size check says nothing about a portal's other requirements.
- Browser and app icons are built from `public/petal.svg`. Some tools load additional code or data on demand. Keep connection and file-limit claims precise.

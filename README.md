# cameras.pirt.co.uk

Source for a film camera site: how cameras work, how to repair them, deep-dive guides to specific cameras, and projects such as 3D-printed cameras and software. Written in Markdown in `content/` and built into a static site with [Eleventy](https://www.11ty.dev/).

## Building the site

Needs Node 26 (see `.nvmrc`).

```sh
nvm use
npm install
npm run build   # writes the static site to _site/
npm start       # local server with live reload at http://localhost:8080
```

### Checks

Every pull request is built and checked by `.github/workflows/checks.yml`. `npm run check` runs the same checks locally, apart from external links:

| Check | Command | What it catches |
|---|---|---|
| Site | `npm run check:site` | Broken internal links, anchors and images; images without a description; missing front matter; images over 1 MB; photos that still hold Exif metadata, which can include a location |
| HTML | `npm run check:html` | Invalid markup, such as duplicate ids or badly nested elements |
| Spelling | `npm run check:spelling` | Spelling, in British English. Add names and technical terms to `tools/checks/words.txt` |
| Accessibility | `npm run check:accessibility` | WCAG A and AA problems that can be detected automatically, including contrast in light and dark; pages that scroll sideways on a phone. Needs Chrome |
| External links | Pull requests, and weekly | Links to other sites that no longer work. Settings are in `lychee.toml` |

The external link check is separate because another site's outage can fail it. Look at what it reports, but it needn't block a merge.

Pages get clean URLs (`content/articles/adjusting-shutter-speeds.md` → `/articles/adjusting-shutter-speeds/`). Relative `.md` and image links in the sources are rewritten to match at build time, and any link to a missing file is reported at the end of the build. Images and PDFs beside the pages are copied through unchanged. `CLAUDE.md` and `AGENTS.md` files inside `content/` are not published. Pages with `published: false` in their front matter are left out of the build, its navigation and the print pages; the build lists any published page that links to one.

Pushing to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). Links are root-relative, so the site must be served from the root of its own domain, not from `bjpirt.github.io/cameras.pirt.co.uk/`.

Each deep-dive guide also gets a single printable page at `/in-depth-guides/<camera>/guide/print/`, with every chapter and appendix in order, for printing to PDF.

Interactive SVGs can be embedded using a Markdown image with an `interactive:` title naming a static SVG for printing:

```md
![Description](images/animation.svg "interactive:images/static-diagram.svg")
```

The build generates a responsive, script-enabled sandboxed iframe and substitutes the static image when printing. Both paths are relative to the Markdown page. Ordinary images are unchanged.

```
cameras.pirt.co.uk/
├── content/                 Site pages; folders mirror the URLs
│   ├── index.md             Home
│   ├── articles/            General how-to articles
│   └── projects/            One folder per project
├── research/                Unpublished research for each guide
├── site/                    Eleventy layouts (_includes), site data (_data) and assets (CSS)
├── tools/checks/            Quality checks run on pull requests
├── eleventy.config.js       Build configuration
└── AGENTS.md                Brief for writing agents
```

Start with `AGENTS.md`.

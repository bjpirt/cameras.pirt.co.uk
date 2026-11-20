# cameras.pirt.co.uk

Source for a film camera repair reference site: how cameras work, how to work on them, and definitive deep-dive guides to specific cameras. Written in Markdown in `content/` and built into a static site with [Eleventy](https://www.11ty.dev/).

## Building the site

Needs Node 26 (see `.nvmrc`).

```sh
nvm use
npm install
npm run build   # writes the static site to _site/
npm start       # local server with live reload at http://localhost:8080
```

Pages get clean URLs (`content/articles/adjusting-shutter-speeds.md` → `/articles/adjusting-shutter-speeds/`). Relative `.md` and image links in the sources are rewritten to match at build time, and any link to a missing file is reported at the end of the build. Images and PDFs beside the pages are copied through unchanged. `CLAUDE.md` and `AGENTS.md` files inside `content/` are not published. Pages with `published: false` in their front matter are left out of the build, its navigation and the print pages; the build lists any published page that links to one.

Each deep-dive guide also gets a single printable page at `/in-depth-guides/<camera>/guide/print/`, with every chapter and appendix in order, for printing to PDF.

```
cameras.pirt.co.uk/
├── content/                 Site pages; folders mirror the URLs
│   ├── index.md             Home
│   ├── articles/            General how-to articles
│   └── in-depth-guides/     One folder per camera: camera page and deep-dive guide
│       ├── nikon-fe/        Nikon FE (the first full guide)
├── research/                Unpublished research for each guide
├── site/                    Eleventy layouts (_includes), site data (_data) and assets (CSS)
├── eleventy.config.js       Build configuration
└── AGENTS.md                Brief for writing agents
```

Start with `AGENTS.md`. For the Nikon FE guide, also read `research/nikon-fe/CLAUDE.md`.

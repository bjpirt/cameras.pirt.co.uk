# cameras.pirt.co.uk: brief for writing agents

## What this project is

Ben's film camera site. It has two halves:

- **Repair reference**: explains *why* cameras behave as they do, not just which screws to undo. Theory first, measured rather than anecdotal, with deep electronics coverage.
- **Projects**: things Ben has designed and made, such as 3D-printed cameras, software, test equipment and replacement electronics.

Don't describe the site as only a repair site in titles, descriptions or introductions. The two halves share a design and link to each other: a project links to the theory it relies on, and a reference page can link to a project that puts it into practice.

It is built into a static site with [Eleventy](https://www.11ty.dev/) (`npm run build`), but content is written only in **Markdown**; don't create HTML or CSS in `content/`. Layouts and styles live in `site/` and are changed only when the site design itself is the task.

**Audience for the repair reference, in priority order:** confident hobbyists going deeper (shutter timing, meters, electronics); small-shop technicians wanting model-specific theory, specs and reference measurements; beginners who want to understand how cameras work and learn sound bench technique.

**Audience for projects:** people who want to build, print, install or modify the thing themselves, and people curious about how it was designed. Don't assume that they repair cameras, or that camera people know software or 3D printing.

## Site structure

`content/` mirrors the site's URLs. This is the planned structure: nine top-level sections. The repair reference is led by theory and technique; the camera guides build on both and link back to them. Projects stands beside the reference.

| Section | Folder | What goes there |
|---|---|---|
| Start here | `content/start-here/` | Learning path, camera types primer, safety, how the guides work |
| How it works | `content/how-it-works/` | Theory: operating sequences, shutters, light measurement, exposure automation, power, optics, mechanisms |
| Techniques | `content/techniques/` | Disassembly, cleaning, lubrication, optical alignment, materials and fabrication, restoration |
| Electronics | `content/electronics/` | Reading schematics, meter and timing circuits, soldering and flex, component substitution, replacement electronics |
| In-depth Guides | `content/in-depth-guides/<camera>/` | One flat folder per camera, named `brand-model` (e.g. `nikon-fe`), with a camera page (`index.md`) and the deep-dive guide's chapters beside it |
| Workshop | `content/workshop/` | Tools and bench, shutter testing, meter calibration, collimators, building a tester |
| Projects | `content/projects/<project>/` | 3D-printed cameras, software, test equipment and other builds. One folder per project, kept apart from the reference |
| Repair logs | `content/repair-logs/` | Records of real repairs, one page per repair, named `brand-model-short-description` |
| Reference | `content/reference/` | Glossary, battery chart, lubricant chart, manual archive links, printable test sheets |

Each section and sub-section has an `index.md` listing its pages. Add new pages to the relevant index.

Folders are created as their content arrives. Only sections with published pages go in the site navigation, which is set in `site/_data/site.js`. General articles currently live in `content/articles/`, which is also in the navigation.

Other folders:

- `research/<camera>/`: research material for each camera guide (not published).

Camera guides may have their own `CLAUDE.md` with camera-specific rules, kept with their research, for example `research/nikon-fe/CLAUDE.md`. Read it before working on that guide.

## Page types

Every page has YAML front matter with `title`, `type` and `published` (`true` or `false`; pages set to `false` are left out of the built site, and the build warns about published pages that link to them). Give every finished page a one-sentence `description`: it is used on listing pages, on the home page and by search engines. Concept and technique pages also carry `prerequisites` (links to the concept pages they build on), `tools` and `camera_types`. Camera pages and guide chapters carry `variants_tested`.

1. **Concept** (`type: concept`), theory: in short; how it works (diagram and steps); the numbers that matter and how they are measured; variations across designs; related techniques and camera guides.
2. **Technique** (`type: technique`), a skill: what it achieves; the principle (linked to its concept page); tools and materials with substitutes; method, one photo or diagram per step; checking the result by measurement; variations between mechanism types.
3. **Camera** (`type: camera`), the hub for a model: identity; design summary linking to concept pages; reference values; links into the deep-dive guide; downloads, parts and donor compatibility.
4. **Project** (`type: project`), something Ben has made: see [Projects](#projects).
5. **Repair log** (`type: repair-log`, `collection: repair-log`), a record of one repair: a summary table (camera, date, cause, fix, result); symptoms; diagnosis (the reasoning, then the checks and readings in order); cause; fix; results measured afterwards; lessons. Link to the camera page and to the guide pages that explain the fault. List each log on its camera page under "Repair logs".

Section indexes use `type: section`; Start here and Reference pages use `type: page`.

## Deep-dive guides

Every camera guide uses the same chapters, so a reader who knows one guide can find their way around another. Don't add, drop or reorder chapters.

1. Overview
2. How it works
3. Checking it over
4. Taking it apart
5. Servicing, system by system
6. Putting it back together
7. Going further
8. Variant sections
9. Appendices

Ground rules:

- **Format.** Each chapter is one page (`NN-slug.md`, or a numbered folder with an `index.md` when a chapter has several pages). The whole guide must also read well printed in order, as one PDF for the bench.
- **Theory once, up front.** All camera-specific theory lives in chapter 2; later chapters link back to it.
- **Camera-specific only.** General principles and techniques live in How it works, Techniques, Electronics and Workshop. Link to them; don't repeat them. The core general pages should exist before a deep dive is published.
- **Specs and measurements together.** Factory targets and tolerances beside Ben's readings from serviced bodies, labelled.
- **Variants in their own sections.** One guide per camera; variant-specific procedures go in chapter 8.
- **No symptom-based navigation.** The site is organised around theory and technique. Fault patterns appear only as worked examples of a diagnostic method.

## Projects

Each project has a folder, `content/projects/<project>/`, whose `index.md` is the project page. Small projects need only that page; larger ones add pages beside it for build instructions, design notes or a build log.

A project page covers, in this order:

1. **What it is**: what it does, who it is for, and a photo, render or screenshot.
2. **Status**: idea, prototype, working or finished, with the current version and known limitations.
3. **Get it**: links to the source repository, model files, releases or downloads, and the licence for each. Say so if something isn't available yet.
4. **How it works**: the design and the decisions behind it, linking to concept pages for general theory.
5. **Make or use it**: what is needed and the steps to follow.
6. **Results**: measurements, sample photographs or test output, including what didn't work.

What to include for each kind of project:

- **3D-printed cameras**: film format, lens and shutter used, flange distance, printer, material, print settings and orientation, supports, bought-in parts, light-tightness and how it was tested.
- **Software**: supported platforms, installation, a short usage example and version. Keep full developer documentation in the source repository and link to it.
- **Electronics and test equipment**: schematic, parts list, firmware, calibration, and accuracy measured against a known reference.
- **Replacement parts and modifications**: the camera variants it fits, whether fitting is reversible, and test results against the original.

The guide chapters, variant rules and warning callouts apply to a project only where they are relevant. Never invent a project's status, specifications, licence or results: ask Ben.

## Conventions

- A fixed set of warning callouts: spring tension, glued parts, fragile flex, point of no return.
- Shutter accuracy in stops (EV error), not just milliseconds.
- Photos: neutral background, scale reference, screw maps overlaid.
- Photo files: originals stay in `raw-images/` (not committed). Import each photo used into the page's `images/` folder at 1800 px wide, about 85% JPEG quality, with metadata stripped, and give it a descriptive name (`wind-lever-leatherette.jpg`, not `DSC00001.JPG`). Write it as a normal image: the alt text describes the photo, the title is the caption. The build makes the resized versions and the viewer.
- Photo annotations: an optional `<name>.annotations.json` beside the photo holds marks (`circle`, `arrow`, `rect`; `style: warning` for warning callouts) in the photo's pixel coordinates, each with an optional number `n`, plus its `source` file, `width` and `height`. Labels go in the caption key against their number, never as text on the photo; an unnumbered mark has no badge and no key entry. Rendering is in `site/lib/overlay.js`.
- Photo editor: `npm run annotate` opens a local app (http://127.0.0.1:4400/) for importing photos from `raw-images/` into a page, filling `<!-- TODO: Photo: … -->` placeholders, editing alt text and captions, and drawing the marks. Run `npm start` alongside it to see the result on the site.
- Camera material lists the variants it was checked on.
- Factory service manuals: link to existing archives; don't re-host scans or reuse their images. Paraphrase; redraw diagrams (SVG preferred).
- Stub pages carry `<!-- Plan: ... -->` comments describing what each section should cover. Replace them as you write. A page containing the line `_To be written._` is a stub, and links to it are marked automatically; remove the line when the page has content.

## Writing style

- British English.
- Plain, precise sentences. Lead each section with its point.
- Units with every number.
- Tables for specifications, limits and pin maps. Numbered lists for procedures. Diagrams for flows, sequences and circuits.
- Explain why, not only what.
- Plain Markdown with relative links between pages (`../../techniques/cleaning.md`). Avoid raw HTML apart from plan comments. Put images in an `images/` folder beside the pages that use them.

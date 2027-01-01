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

`content/` mirrors the site's URLs. This is the planned structure: eight top-level sections. The repair reference is led by theory and technique; the camera guides build on both and link back to them. Projects stands beside the reference.

| Section | Folder | What goes there |
|---|---|---|
| Start here | `content/start-here/` | Learning path, camera types primer, safety, how the guides work |
| How it works | `content/how-it-works/` | Theory: operating sequences, shutters, light measurement, exposure automation, power, optics, mechanisms |
| Techniques | `content/techniques/` | Disassembly, cleaning, lubrication, optical alignment, materials and fabrication, restoration |
| Electronics | `content/electronics/` | Reading schematics, meter and timing circuits, soldering and flex, component substitution, replacement electronics |
| In-depth Guides | `content/in-depth-guides/<camera>/` | One flat folder per camera, named `brand-model` (e.g. `nikon-fe`), with a camera page (`index.md`) and the deep-dive guide's chapters beside it |
| Workshop | `content/workshop/` | Tools and bench, shutter testing, meter calibration, collimators, building a tester |
| Projects | `content/projects/<project>/` | 3D-printed cameras, software, test equipment and other builds. One folder per project, kept apart from the reference |
| Reference | `content/reference/` | Glossary, battery chart, lubricant chart, manual archive links, printable test sheets |

Each section and sub-section has an `index.md` listing its pages. Add new pages to the relevant index.

Folders are created as their content arrives. Only sections with published pages go in the site navigation, which is set in `site/_data/site.js`. General articles currently live in `content/articles/`, which is also in the navigation.

Other folders:

- `research/<camera>/`: research material for each camera guide (not published).

Camera guides may have their own `CLAUDE.md` with camera-specific rules, kept with their research, for example `research/nikon-fe/CLAUDE.md`. Read it before working on that guide.

## Page types

Every page has YAML front matter with `title`, `type` and `published` (`true` or `false`; pages set to `false` are left out of the built site, and the build warns about published pages that link to them). Give every finished page a one-sentence `description`: it is used on listing pages, on the home page and by search engines. Concept and technique pages also carry `prerequisites` (links to the concept pages they build on), `tools` and `camera_types`. Camera pages and guide chapters carry `variants_tested`.

These optional fields control how a page looks:

| Field | Where | What it does |
|---|---|---|
| `image` | Any page | The small picture beside the page in lists. Without it, the first image in the page is used, or a camera icon if it has none. Pictures are cropped to 3:2 and shown small, so choose a close, simple one |
| `image_alt` | Camera pages | Describes `image`, which a camera page also shows beside its introduction. Required there |
| `featured` | Articles, projects and camera pages | A number. When a section has more entries than the home page shows, the lowest numbers come first |
| `maker`, `camera_type` | Camera pages | The maker it is listed under, and a short type such as `35 mm SLR` shown in lists |
| `facts` | Camera pages | Key facts beside the title: a list of `name` and `value` |

The index of In-depth Guides uses `lists: camera`, which groups the cameras by maker.

In camera guides, put each photo directly before the numbered steps it illustrates. The page then sets them side by side.

1. **Concept** (`type: concept`), theory: in short; how it works (diagram and steps); the numbers that matter and how they are measured; variations across designs; related techniques and camera guides.
2. **Technique** (`type: technique`), a skill: what it achieves; the principle (linked to its concept page); tools and materials with substitutes; method, one photo or diagram per step; checking the result by measurement; variations between mechanism types.
3. **Camera** (`type: camera`), the hub for a model: identity; design summary linking to concept pages; reference values; links into the deep-dive guide (added automatically); downloads, parts and donor compatibility.
4. **Project** (`type: project`), something Ben has made: see [Projects](#projects).

Section indexes use `type: section`; Start here and Reference pages use `type: page`.

## Deep-dive guides

A guide has as many sections as its camera needs. A simple camera might have three; a complicated one might have ten. Where a guide covers one of these subjects, use this name and keep to this order, so a reader who knows one guide can find their way around another:

1. Background
2. The different models and their differences
3. How the camera works
4. Disassembly guides
5. Servicing, system by system
6. Repair guides

Leave out the ones a camera doesn't need, and put any others where they make sense in the reading order. Don't add an empty section to match another guide.

Ground rules:

- **Format.** Each section is one page (`NN-slug.md`), or a numbered folder with an `index.md` when it has several pages. The camera page lists them itself: a section of up to six pages appears with small pictures and a longer one as a plain list, so don't write the list in its `index.md`. The whole guide must also read well printed in order, as one PDF for the bench.
- **Theory once, up front.** All camera-specific theory lives in "How the camera works"; later sections link back to it.
- **Camera-specific only.** General principles and techniques live in How it works, Techniques, Electronics and Workshop. Link to them; don't repeat them. The core general pages should exist before a deep dive is published.
- **Specs and measurements together.** Factory targets and tolerances beside Ben's readings from serviced bodies, labelled.
- **Variants in their own sections.** One guide per camera. Describe the variants under "The different models and their differences", and mark any procedure that applies to only some of them.
- **Theory before symptoms.** The site is organised around theory and technique, not symptoms. A guide may have one page on diagnosing faults, which reasons from how the camera behaves to the cause and links to the page that deals with it.

## Projects

Each project has a folder, `content/projects/<project>/`, whose `index.md` is the project page. Give it `collection: project` so that it is listed on the Projects and home pages. Small projects need only that page; larger ones add pages beside it for build instructions, design notes or a build log.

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
- Camera material lists the variants it was checked on.
- Factory service manuals: link to existing archives; don't re-host scans or reuse their images. Paraphrase; redraw diagrams (SVG preferred).
- Stub pages carry `<!-- Plan: ... -->` comments describing what each section should cover. Replace them as you write. A page containing the line `_To be written._` is a stub, and links to it are marked automatically; remove the line when the page has content.

## Before you finish

Run `npm run check` and fix what it reports. Add a word to `tools/checks/words.txt` only when it is a correct name or technical term. Don't loosen a check's settings to make a page pass; say what is wrong instead.

## Writing style

- British English.
- Plain, precise sentences. Lead each section with its point.
- Units with every number.
- Tables for specifications, limits and pin maps. Numbered lists for procedures. Diagrams for flows, sequences and circuits.
- Explain why, not only what.
- Plain Markdown with relative links between pages (`../../techniques/cleaning.md`). Avoid raw HTML apart from plan comments. Put images in an `images/` folder beside the pages that use them.

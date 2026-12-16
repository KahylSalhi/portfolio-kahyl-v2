# Implementation Plan: Direction artistique définitive et galeries de preuves des projets

**Branch**: `002-direction-artistique` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-direction-artistique/spec.md`

## Summary

Publish the 35 selected captures (36 validated minus the duplicate `config-rip2`) as staged,
accessible galleries on the seven case studies, inside the final art direction: A « Le Fil »
as the structure, a B-inspired immersive home opening, and C elements for verified Cisco
data. A local, guarded preparation script turns the private validation export, the verified
masked copies and the legacy captures into metadata-free WebP files, a public media manifest
and an audit; only those outputs are versioned, so the Vercel build never depends on private
files. Project text is corrected to match the captures (three Bash projects become
« Démonstration réalisée », Cisco values and limits, VigilFlow inconsistency, assistant
versions).

## Technical Context

**Language/Version**: TypeScript 7 (app), JavaScript ESM on Node 26 (local scripts)

**Primary Dependencies**: React 19, React Router 8 (SSR off, pre-rendered routes), Vite 8,
Motion 14, Tailwind 4 import with BEM styles (as in spec 001); new devDependency `sharp`
for the local script only (owner approval required, research R1)

**Storage**: Static files — versioned JSON (`app/data/project-galleries.json`,
`app/data/generated/project-media.json`, `scripts/media/media-audit.json`) and WebP under
`public/assets/images/projects/<slug>/`

**Testing**: Vitest (data, privacy and media checks), Playwright with
`@axe-core/playwright` (behavior, accessibility, responsive), existing suites updated

**Target Platform**: Static site deployed later on Vercel; evergreen desktop and mobile
browsers; local scripts on Windows (owner's machine)

**Project Type**: Web application (single front-end project with local build-time tooling)

**Performance Goals**: Gallery images ≥ 40 % smaller than the 2.27 MB of sources; < 150 KB of
images before first scroll on a 390 px phone per case study; no layout shift from images

**Constraints**: No change to `ancien-portfolio/` or `app/features/network-scene/`; title
« BUILDING CONNECTIONS » unchanged; fonts unchanged; no automatic removal of CSS selectors;
no file deletion, push or deployment without owner approval

**Scale/Scope**: 7 case studies, 35 captures (≈ 50 WebP files with variants), 3 page types
restyled (home, project index, case study)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I. Verifiable content and privacy | Pass | Only owner-validated captures; masked copies for sensitive ones; every statement cites a capture (contract `gallery-content.md`); audit and tests guard against leaks |
| II. Distinctive editorial art direction | **Gate — amendment needed** | Palette is closed to ivory, charcoal, electric blue; the owner kept a restrained coral accent. Amend to 1.1.0 before relying on it (research R9, task T001). Layout avoids card grids and decorative gradients |
| III. Accessible, responsive experience | Pass | Native modal dialog, keyboard and touch support, focus return, reduced motion, no-JS fallback, axe and 390 px checks |
| IV. Maintainable, lightweight engineering | Pass | React/TypeScript/Vite; Motion for transitions; no lightbox library; heavy assets lazy-loaded; `sharp` is a dev-only tool outside the build |
| V. Spec-first delivery and verification | Pass | Spec, plan and tasks prepared for review before code; tests listed; `ancien-portfolio/` read-only |

Gate result: proceed with design; implementation of coral-dependent styles waits for the
approved amendment.

## Project Structure

### Documentation (this feature)

```text
specs/002-direction-artistique/
├── spec.md
├── plan.md                 # this file
├── research.md             # Phase 0
├── data-model.md           # Phase 1
├── quickstart.md           # Phase 1
├── contracts/
│   ├── gallery-content.md  # 35 captures, captions, text changes
│   ├── media-pipeline.md   # local preparation process
│   └── ui-contract.md      # gallery, enlarged view, pages
├── checklists/requirements.md
└── tasks.md                # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
scripts/media/
├── build-project-media.mjs     # local only: guards, encoding, atomic write
├── verify-project-media.mjs    # versioned outputs only
├── webp-inspect.mjs            # shared RIFF parser and SHA-256 helpers
├── excluded-captures.mjs       # permanently excluded names
└── media-audit.json            # generated, versioned

app/data/
├── project-galleries.json      # published selection (versioned, edited by hand)
├── generated/project-media.json# generated manifest (versioned)
├── galleries.ts                # typed access: getProjectGallery(slug), stage grouping
├── cisco-rip-evidence.ts       # verified addressing plan
├── projects.ts                 # text changes, media → gallery
└── types.ts                    # GalleryEntry, PublishedMedia, GalleryStage

app/components/gallery/
├── ProjectGallery.tsx          # stages, figures, triggers
├── GalleryLightbox.tsx         # native dialog, controls, live region
└── useGalleryNavigation.ts     # keys, swipe, preload, focus return

app/components/editorial/
├── VerifiedAddressingPlan.tsx  # Cisco C element
└── HeroComposition.tsx         # B-inspired opening (scene untouched)

app/routes/{home,projects,project-detail}.tsx
app/styles/{gallery.css,direction-a.css}   # imported after global.css in app/root.tsx

public/assets/images/projects/<slug>/<id>-<width>.webp

tests/unit/{project-galleries,project-media,projects}.test.ts
tests/e2e/{project-gallery,projects,home,accessibility,responsive-accessibility}.spec.ts
```

**Structure Decision**: Keep the existing single React Router project. Build-time tooling
lives in `scripts/media/` and is wired through npm scripts that the site build never calls.
Public data stays in `app/data/`, separated from layout as the constitution requires.

## Implementation Approach

1. **Governance and tooling**: constitution amendment for coral (owner approval);
   `sharp` devDependency (owner approval); npm scripts `media:build`, `media:verify`.
2. **Media pipeline (US1)**: selection JSON from the content contract → build script with
   guards E01–E10 → generated WebP, manifest, audit → verify script and unit tests →
   clean-clone build check.
3. **Galleries (US2)**: typed data access → `ProjectGallery` + `GalleryLightbox` →
   integrate in `project-detail.tsx` → e2e tests for keyboard, touch, focus, reduced motion,
   no-JS.
4. **Content (US3)**: apply `gallery-content.md` §3 to `projects.ts`; update unit and e2e
   expectations (statuses, media counts).
5. **Case study in A + Cisco C (US4)**: thread layout and stage nodes in `direction-a.css`;
   « Preuves disponibles » counts; `VerifiedAddressingPlan`.
6. **Home and index (US5)**: B-inspired opening around the unchanged scene; index on the
   thread with `previewId` captures.
7. **Polish**: axe and 390 px sweep, performance budget check, list of CSS selectors made
   obsolete (no deletion), owner review of captions, request approval to delete the four
   legacy PNGs.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| A sensitive original slips into `public/` | Guards E02–E07, audit fingerprints, `media:verify` in tests, review of `git status` before every commit |
| Lossy compression blurs CLI text | Per-image lossless/lossy choice (R2); visual review of every capture in the enlarged view |
| `global.css` conflicts with new styles | New files imported last, BEM block names `gallery`, `lightbox`, `thread`; no deletion of old selectors |
| Phase 23 work-in-progress on `/projets` diverges from direction A | US5 reworks `/projets` on top of it; e2e `projects.spec.ts` updated in the same task |
| Owner refuses `sharp` | Fallback encoder through Playwright's Chromium (R1), same guards and audit |

## Constitution Check (Post-Design)

Re-evaluated after Phase 1: principles I, III, IV and V pass with the contracts and tests
above; principle II remains gated on the coral amendment (T001). No other violation.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Coral accent outside the constitution palette | Owner decision of 2026-12-10; marks limitations and items to confirm | Using blue or charcoal for limitations loses the distinction the owner asked for; handled by amendment, not by exception |

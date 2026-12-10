---

description: "Task list for feature 002 — final art direction and project evidence galleries"
---

# Tasks: Direction artistique définitive et galeries de preuves des projets

**Input**: Design documents from `specs/002-direction-artistique/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (gallery-content.md, media-pipeline.md, ui-contract.md), quickstart.md

**Tests**: Included — the constitution requires tests for important behavior, and the spec defines privacy, keyboard, touch and accessibility guarantees that must be checked automatically.

**Organization**: Tasks are grouped by user story so each story can be implemented and verified on its own.

**Owner gates**: tasks marked ⚠ need the owner's explicit approval before they are executed. No task pushes, deploys, deletes a file without approval, or modifies `ancien-portfolio/` or `app/features/network-scene/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: US1–US5 from spec.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Governance and tooling the feature relies on

- [x] T001 ⚠ Amend `.specify/memory/constitution.md` to version 1.1.0: principle II allows a restrained coral accent `#FF7049` reserved for limitations, items to confirm and rare emphasis; update the Sync Impact Report and Last Amended date (research R9)
- [x] T002 ⚠ Add `sharp` as a devDependency in `package.json` and `package-lock.json` (research R1); if refused, record the decision in `specs/002-direction-artistique/research.md` and use the Chromium fallback in T012–T015
- [x] T003 Add npm scripts `media:build` (`node scripts/media/build-project-media.mjs`) and `media:verify` (`node scripts/media/verify-project-media.mjs`) in `package.json`; confirm `build`, `dev` and `test` do not call `media:build`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared types, the public selection and helpers used by every story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 [P] Add `GalleryStage` (`"presentation" | "code" | "execution"`), `GalleryEntry`, `GallerySelection`, `PublishedMedia`, `PublishedMediaVariant` and `MediaAuditRecord` types in `app/data/types.ts` exactly as in `data-model.md` (`id` matches `^[a-z0-9]+(-[a-z0-9]+)*$`; `caption` max 320 characters; `alt` max 160 characters)
- [x] T005 [P] Create `scripts/media/excluded-captures.mjs` exporting the permanently excluded names: `projet-ia-interface.jpg`, `projet-ia-dns.jpg`, `projet-ia-ping.jpg`, `projet-ia-permission.jpg`, `vigilflow-login2.png`, `reseau-1.png`, `reseau-2.png`, `config-rip2.png`, `pp.jpeg`, `photo-profil.jpeg`, `bash-1.jpeg`
- [x] T006 [P] Create `scripts/media/webp-inspect.mjs`: RIFF/WebP chunk lister, allowed-chunk check (`VP8 `, `VP8L`, `VP8X`, `ALPH`), SHA-256 helper; no dependency beyond Node
- [x] T007 Create `app/data/project-galleries.json` with the 35 entries, stages, captions, alts, `masked` flags and `previewId`s copied verbatim from `contracts/gallery-content.md` §1
- [x] T008 Create `app/data/galleries.ts`: `getProjectGallery(slug)` returning non-empty stages in order with entries joined to `app/data/generated/project-media.json`, `getPreviewMedia(slug)`, and `getStageCounts(slug)`; fail loudly in development if an entry has no generated media

**Checkpoint**: Selection and helpers ready — US1 can generate media; US3 can start in parallel

---

## Phase 3: User Story 1 — Publish only authorized project media (Priority: P1) 🎯 MVP

**Goal**: Generate metadata-free WebP images for the 35 selected captures from the private export and verified masked copies, with an audit; version only public outputs.

**Independent Test**: `npm run media:build -- --export document-valider/inventaire-valide-2026-12-10.json`, then `npm run media:verify`, `npm test`, and a clean-clone build (quickstart §1–3).

### Tests for User Story 1 (write first, they must fail)

- [x] T009 [P] [US1] `tests/unit/project-galleries.test.ts`: 35 entries; counts per project 8, 4, 5, 2, 4, 5, 7; stages ordered presentation → code → execution; unique ids matching the regex; caption ≤ 320 and alt ≤ 160 characters; every `previewId` belongs to its project; no `source` or `id` from the excluded list; `config-rip2.png` absent
- [x] T010 [P] [US1] `tests/unit/project-media.test.ts`: every variant listed in `app/data/generated/project-media.json` exists under `public/`, is listed in `scripts/media/media-audit.json` with the same dimensions and SHA-256, contains only allowed RIFF chunks, is no wider than 1600 px; every file under `public/assets/images/projects/<slug>/` is in the audit; every masked entry has `checks.masksUniform: true`
- [x] T011 [P] [US1] `tests/unit/privacy-boundaries.test.ts`: no text file under `app/`, `public/` or `scripts/media/*.json` contains `document-valider`, `galerie-validation`, `ancien-portfolio` or `-masque`; `.gitignore` and `.vercelignore` list `document-valider`, `docs/galerie-validation` and `ancien-portfolio`

### Implementation for User Story 1

- [x] T012 [US1] `scripts/media/build-project-media.mjs` — arguments per `contracts/media-pipeline.md` (`--export` required, exit code 2 when missing); load and validate the export shape (E01); validate the selection against the export and the excluded list (E02, E03, E05, E09)
- [x] T013 [US1] Same file — resolve sources: masked entries only from `--masked-dir` with `ok: true` in `verification.json`, refuse any resolved path under `ancien-portfolio/` for them (E04); pixel-identical source and duplicate id guard (E08)
- [x] T014 [US1] Same file — encode variants: `full` at source width capped at 1600 px, `medium` at 960 px only when the source is wider than 1200 px, never wider than the source (E10); lossless vs lossy (quality 86, effort 6) rule keeping lossless unless lossy is ≥ 25 % smaller; sRGB, no metadata
- [x] T015 [US1] Same file — per-variant checks: mask areas from `--masks` scaled and shrunk by 2 px must be uniform within 6 per channel (E06); RIFF chunk whitelist (E07); write everything to a temporary folder, then swap into `public/assets/images/projects/<slug>/` for the seven slugs only, and write `app/data/generated/project-media.json` and `scripts/media/media-audit.json`; on any failure write nothing (exit 1); never touch the four PNGs at the root of `public/assets/images/projects/`
- [x] T016 [US1] `scripts/media/verify-project-media.mjs` implementing every `media:verify` rule of `contracts/media-pipeline.md` using `scripts/media/webp-inspect.mjs` and `scripts/media/excluded-captures.mjs`
- [x] T017 [US1] Run `npm run media:build -- --export document-valider/inventaire-valide-2026-12-10.json`; review the 35 outputs in a contact sheet generated in the session scratchpad; check `git status` lists only `public/assets/images/projects/<slug>/`, `app/data/generated/project-media.json` and `scripts/media/media-audit.json`; run T009–T011 (they must pass)
- [x] T018 [US1] Run the three negative checks of `quickstart.md` §1 on copies stored outside the repository; record commands and outcomes in `specs/002-direction-artistique/verification.md`
- [x] T019 [US1] Clean-clone build check of `quickstart.md` §3 (clone into a sibling folder, `npm ci`, `npm run typecheck`, `npm run build`, search `build/` for forbidden strings); record results in `specs/002-direction-artistique/verification.md`; keep the clone until the owner approves its removal

**Checkpoint**: Authorized media exist, are verified and versionable; nothing private is tracked

---

## Phase 4: User Story 2 — Read a project's evidence as a staged gallery (Priority: P1)

**Goal**: Staged galleries with large readable captures, captions and an accessible enlarged view on all seven case studies.

**Independent Test**: `npm run test:e2e -- project-gallery` on desktop and mobile projects; manual pass with keyboard only.

### Tests for User Story 2 (write first, they must fail)

- [x] T020 [P] [US2] `tests/unit/gallery-navigation.test.ts` for pure helpers: index clamping without wrap, swipe threshold 50 px, ignored swipe when zoomed, neighbor indexes to preload
- [x] T021 [P] [US2] `tests/e2e/project-gallery.spec.ts`: for each slug, stage headings and capture order match `app/data/project-galleries.json`; open by click, Enter and Space; Left/Right and buttons; « Précédente » disabled on first and « Suivante » on last; Escape, « Fermer » and backdrop close; focus returns to the trigger; live region announces « i / n »; swipe on the mobile project; `reducedMotion: "reduce"` shows no transition; `javaScriptEnabled: false` makes the trigger open the full-size WebP; a failed image (route abort) shows « Cette capture n'a pas pu être chargée. » and the full-size link

### Implementation for User Story 2

- [x] T022 [P] [US2] `app/components/gallery/galleryNavigation.ts` — pure helpers tested by T020
- [x] T023 [US2] `app/components/gallery/ProjectGallery.tsx` — one `<section>` per non-empty stage with an `h2`; `<figure>` per capture with link fallback to the full variant, `<img>` with `width`, `height`, `srcset`, `sizes="(min-width: 1100px) 960px, 100vw"`, `decoding="async"`, `loading="eager"` only for the first capture; `figcaption` with the caption; displayed width `min(100%, Npx)`
- [x] T024 [US2] `app/components/gallery/GalleryLightbox.tsx` — native `<dialog>` opened with `showModal()`, labelled by the caption; image, caption, « i / n », « Ouvrir l'image en taille réelle »; « Précédente », « Suivante », « Fermer »; polite live region; error state; scroll lock; Motion fade/scale disabled under reduced motion
- [x] T025 [US2] `app/components/gallery/useGalleryNavigation.ts` — keyboard (Left, Right; Escape handled by the dialog), pointer swipe ignored when `visualViewport.scale > 1`, preload of neighbor full variants, focus return to the trigger, backdrop click close
- [x] T026 [P] [US2] `app/styles/gallery.css` (BEM blocks `gallery`, `lightbox`; `touch-action: pan-x pan-y pinch-zoom` on the lightbox image; visible focus) and import it after `global.css` in `app/root.tsx`
- [x] T027 [US2] Replace the `project.media` rendering in `app/routes/project-detail.tsx` with `ProjectGallery` fed by `getProjectGallery(project.slug)`; run T020–T021 (they must pass)

**Checkpoint**: Galleries work on the seven case studies with the current page layout

---

## Phase 5: User Story 3 — Trust the facts shown for each project (Priority: P2)

**Goal**: Statuses, text and limitations match the captures exactly.

**Independent Test**: `npm test -- projects` and `npm run test:e2e -- projects`; each changed statement traced in `contracts/gallery-content.md` §3.

### Tests for User Story 3 (write first)

- [x] T028 [P] [US3] Update `tests/unit/projects.test.ts`: `network-monitor`, `linux-diagnostic`, `bash-user-manager` have status `working-demo` and label « Démonstration réalisée »; no project has a `media` field; each `mediaIds` equals that project's gallery ids; Cisco limitations include « La configuration de Router2 n'a pas été capturée. »; VigilFlow limitations include the « PC1 » / « Imprimante » statement
  - Note: the « no `media` field » check is deferred to US5 (T041, T042): home and the project list still read those fields.
- [x] T029 [P] [US3] Update `tests/e2e/projects.spec.ts` status expectations for the three projects and check the VigilFlow limitation text on `/projets/vigilflow`
  - Note: the VigilFlow limitation is checked in `tests/e2e/case-study.spec.ts`.

### Implementation for User Story 3

- [x] T030 [US3] Apply `contracts/gallery-content.md` §3 to `network-monitor`, `linux-diagnostic` and `bash-user-manager` in `app/data/projects.ts`
- [ ] T031 [US3] Apply §3 to `cisco-rip`, `vigilflow` and `system-network-diagnostic` in `app/data/projects.ts`; remove the four `media` fields; set every `mediaIds` to the project's gallery ids; keep `contentStatus: "draft"` until owner review (T046)
  - Partly done: §3 texts, statuses and `mediaIds` are applied; the four `media` fields stay until US5 replaces them on home and the project list.
- [x] T032 [US3] Run `tests/unit/content-validation.test.ts` and adjust only rules made obsolete by the new wording, documenting each change in the test file

**Checkpoint**: Content is evidence-based and tests reflect it

---

## Phase 6: User Story 4 — Explore a case study in the « Le Fil » direction (Priority: P2)

**Goal**: Case-study layout on the thread with stage nodes and the Cisco verified addressing plan.

**Independent Test**: `npm run test:e2e -- case-study` at 1440 px and 390 px.

### Tests for User Story 4 (write first)

- [x] T033 [P] [US4] `tests/unit/cisco-evidence.test.ts`: every `sourceId` in `app/data/cisco-rip-evidence.ts` is a `cisco-rip` gallery id; the Router2 row has `kind: "not-captured"` and no value; values equal research R8
- [x] T034 [P] [US4] `tests/e2e/case-study.spec.ts`: thread and stage nodes present in reading order; « Preuves disponibles » shows stage counts; sections Contexte, Démarche, Résultat, Limites in order; Cisco table rows and « Configuration non capturée »; a source link opens the matching capture in the enlarged view; no horizontal overflow at 390 px

### Implementation for User Story 4

- [x] T035 [P] [US4] `app/data/cisco-rip-evidence.ts` with the rows of research R8
- [x] T036 [US4] `app/components/editorial/VerifiedAddressingPlan.tsx` — accessible table plus compact SVG diagram; source buttons open the lightbox at the cited capture
- [x] T037 [US4] Restructure `app/routes/project-detail.tsx` along the thread (header facts with `getStageCounts`, stage nodes, Cisco block after the gallery, sections, coral « Limites ») and add `app/styles/direction-a.css` imported after `gallery.css` in `app/root.tsx`; coral used only after T001 is approved

**Checkpoint**: Case studies follow direction A; Cisco shows only verified values

---

## Phase 7: User Story 5 — Immersive home page and project index (Priority: P3)

**Goal**: B-inspired dark opening around the unchanged title and 3D scene; project index on the thread with gallery previews.

**Independent Test**: `npm run test:e2e -- home projects navigation` with and without reduced motion; `git diff --stat -- app/features/network-scene` is empty.

### Tests for User Story 5 (write first)

- [ ] T038 [P] [US5] Update `tests/e2e/home.spec.ts`: exact title « BUILDING CONNECTIONS »; dark opening present; scene controls Routeur, Switch, Serveur and the non-3D fallback still work; « Voir les projets » and « Me contacter » reachable at 390 px
- [ ] T039 [P] [US5] Update `tests/e2e/projects.spec.ts`: seven projects on the thread; each preview `src` is under `/assets/images/projects/<slug>/` and matches the project's `previewId`

### Implementation for User Story 5

- [ ] T040 [US5] B-inspired opening in `app/components/editorial/HeroComposition.tsx` and `app/routes/home.tsx` (full-bleed charcoal block, `min-height: 100svh` on desktop, transition into the ivory thread); styles in `app/styles/direction-a.css`; no change under `app/features/network-scene/`
- [ ] T041 [US5] Rework `app/routes/projects.tsx` on the thread with `getPreviewMedia(slug)` (medium variant) and the status legend; build on the phase 23 work already on this branch
- [ ] T042 [US5] Use `getPreviewMedia` for the featured projects on `app/routes/home.tsx`

**Checkpoint**: All three page types follow the final art direction

---

## Phase 8: Polish & Cross-Cutting Concerns

- [x] T043 [P] Extend `tests/e2e/accessibility.spec.ts` and `tests/e2e/responsive-accessibility.spec.ts` to the seven case studies and to the open lightbox state (axe: no serious or critical violation; no overflow at 390 px)
- [ ] T044 [P] Add a performance check to `tests/e2e/project-gallery.spec.ts`: on a 390 px viewport, image bytes transferred before scrolling < 150 KB per case study, and cumulative layout shift from images ≈ 0 (PerformanceObserver `layout-shift` < 0.01); report the total WebP size against the 2.27 MB of sources (SC-006)
- [ ] T045 [P] List the selectors of `app/styles/global.css` made obsolete by US2, US4 and US5 in `specs/002-direction-artistique/css-cleanup-candidates.md`, with a search for dynamic class construction for each; delete nothing
- [ ] T046 Owner review: read each caption against its enlarged capture and confirm no masked value is visible; set `contentStatus` to `"owner-reviewed"` in `app/data/projects.ts` only for confirmed projects
- [ ] T047 ⚠ Ask the owner whether to delete the four unused legacy PNGs in `public/assets/images/projects/` (`password-checker-code.png`, `cisco-topology.png`, `vigilflow-chart.png`, `bash-user-manager-code.png`); delete them and update tests only if approved
- [ ] T048 [P] Add a pointer in `specs/001-portfolio-bts-sisr/contracts/ui-contract.md` « Content and media » to `specs/002-direction-artistique/contracts/ui-contract.md`, and update `docs/inventaire-medias-ancien-portfolio.md` with each capture's publication state (published / validated, unpublished / excluded), without sensitive values
- [ ] T049 Full validation: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`, `quickstart.md` §2–5; confirm `git diff --stat -- app/features/network-scene ancien-portfolio` is empty and `git status` lists no private file; record results in `specs/002-direction-artistique/verification.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 and T002 wait for owner approval; T003 can start immediately.
- **Foundational (Phase 2)**: after T003; blocks every story.
- **US1 (Phase 3)**: after Phase 2 and T002 (encoder).
- **US2 (Phase 4)**: after US1 (needs generated media and manifest).
- **US3 (Phase 5)**: after Phase 2 only (text and `mediaIds`); can run in parallel with US1/US2.
- **US4 (Phase 6)**: after US2 (lightbox) and US3 (Cisco text); coral styles after T001.
- **US5 (Phase 7)**: after US1 (preview media); independent of US3 and US4.
- **Polish (Phase 8)**: after the stories in scope.

### User Story Dependencies

```text
Setup ─▶ Foundational ─┬─▶ US1 ─▶ US2 ─▶ US4
                       │          └──────────▶ US5 (needs US1 only)
                       └─▶ US3 ──────────────▶ US4
```

### Within Each User Story

- Tests first, confirmed failing, then implementation, then the story checkpoint.
- Data and helpers before components; components before route integration.

### Parallel Opportunities

- T004, T005, T006 in parallel.
- T009, T010, T011 in parallel; then T012 → T015 in sequence (same file).
- T020, T021, T022, T026 in parallel within US2.
- US3 (T028–T032) in parallel with US1 and US2.
- T033, T034, T035 in parallel within US4; T038, T039 in parallel within US5.
- T043, T044, T045, T048 in parallel during polish.

## Parallel Example: User Story 2

```text
Task: "Pure navigation helpers in app/components/gallery/galleryNavigation.ts" (T022)
Task: "Unit tests in tests/unit/gallery-navigation.test.ts" (T020)
Task: "E2E gallery tests in tests/e2e/project-gallery.spec.ts" (T021)
Task: "Gallery and lightbox styles in app/styles/gallery.css" (T026)
```

## Implementation Strategy

### MVP (US1 + US2)

1. Phase 1 (with owner approvals) and Phase 2.
2. US1: authorized media generated, verified, clean build proven. **Stop and review** `git status` with the owner before the first commit of images.
3. US2: galleries live on the current case-study layout. **Stop and validate** with the owner.

### Incremental Delivery

1. US3 can be delivered as soon as Phase 2 is done (text only).
2. US4 then gives the case studies their final structure and the Cisco plan.
3. US5 completes the art direction on the home page and the index.
4. Each increment ends with typecheck, unit, e2e and accessibility checks and a local commit; no push or deployment without the owner's approval.

## Notes

- `[P]` = different files, no dependency on unfinished tasks.
- Commit after each task group with only the files of that group; never add `document-valider/`, `docs/galerie-validation/` or `ancien-portfolio/`.
- Stop at any checkpoint to validate the story independently.

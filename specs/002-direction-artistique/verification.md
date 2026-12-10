# Verification log — feature 002 (steps 2 and 3)

**Date**: 2026-12-10 | **Branch**: `002-direction-artistique` | **Tooling**: Node 26.13, sharp 0.35.6

## Media preparation (US1)

`npm run media:build -- --export document-valider/inventaire-valide-2026-12-10.json`

- 35 captures, 41 WebP files (6 captures also have a 960 px variant), 9 from verified masked
  copies. Exit code 0.
- Sizes: 2.27 MB of sources → 0.76 MB for full variants (−66.6 %), 0.93 MB with the 960 px
  variants.
- Encoding: 36 files lossless (`VP8L`), 5 lossy (`VP8 `); no `VP8X`, EXIF, XMP or ICC chunk.
  Masked captures are all lossless; mask areas checked in every variant.
- Second run: identical file list and SHA-256 fingerprints.

### Negative checks (copies stored outside the repository)

| Input | Result |
|---|---|
| Export with `config-rip.png` set to `a-decider` | Refused E02, exit 1, nothing written |
| Export pointing `linux-sup.png` to the original capture | Refused E04, exit 1, nothing written |
| Export changing the category of `linux-sup.png` | Refused E05, exit 1, nothing written |
| Selection adding `vigilflow-login2.png` | Refused E03, exit 1, nothing written |
| Selection adding `config-rip2.png` | Refused E03, exit 1, nothing written |
| Selection adding `projet-ia-ping.jpg` | Refused E03, exit 1, nothing written |
| Masked copies folder replaced by the legacy captures folder | Refused E04, exit 1, nothing written |
| No `--export` argument | Usage message, exit 2 |

Manifest and audit fingerprints unchanged after all eight runs.

### Clean build without private folders

Files copied: exactly those Git would version (`git ls-files -co --exclude-standard`), minus
the `.vercelignore` entries; none from `document-valider/` or `docs/galerie-validation/`.
In that copy: `npm ci`, `npm run typecheck`, `npm run build` succeed; 13 routes pre-rendered;
each case study's HTML contains its gallery figures (8, 4, 5, 2, 4, 5, 7); 41 WebP files in
`build/client`, none with metadata (re-read with sharp); no occurrence of
`document-valider`, `galerie-validation`, `ancien-portfolio` or `-masque` in `build/`;
`media:verify` and the unit tests pass. The gallery JSON is not shipped in client bundles
(read through the route loader).

## Galleries (US2)

- Unit: 46 tests pass (10 files), including selection, media audit, tamper detection,
  privacy boundaries and navigation helpers.
- E2E `project-gallery.spec.ts`: 14 tests, 210/210 passes over 15 repetitions (order and
  stages for 7 projects, click/Enter/Space, arrows and buttons without wrapping, focus
  cycling and return, caption labelling, scroll lock, touch swipe, reduced motion, image
  error state, no-JavaScript fallback).
- Full e2e suite: 75 tests; passes completely with 2 workers (3/3 runs). With the default
  worker count, `technology-watch.spec.ts` (Zero Trust flow) and `navigation.spec.ts`
  (mobile menu) fail intermittently. Both also fail on the pre-change commit `79ca981`
  (Zero Trust 1/4 full runs; mobile menu 11/20 isolated repetitions before, 12/20 after):
  pre-existing flakiness, not modified here.
- No horizontal overflow at 390 px; enlarged view is a true modal dialog on desktop and
  mobile.

## Case studies (US3, US4)

Recorded on 2026-12-10, branch `002-direction-artistique`, not committed.

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm test` | 11 files, 54 tests pass (new: `cisco-evidence.test.ts`, evidence-based content in `projects.test.ts`) |
| `npm run build` | pass; no private path or `-masque` string in `build/` |
| `npm run media:verify` | 41 WebP conform |
| `npx playwright test --workers=2` (twice) | 84 / 84 pass each run (before the project list status test was added) |
| Full run before commit, `--workers=2` | 85 / 85 pass |
| Full run before commit, default parallelism | 84 / 85: only « the mobile menu opens and closes after navigation » fails, the known pre-existing flake |
| `tests/e2e/projects.spec.ts` | 13 / 13 pass, including the list status check |
| axe on the seven case studies and on the open enlarged view at 1440 px and 390 px | no violation |
| Horizontal overflow, Cisco RIP, Diagnostic Linux and VigilFlow at 1440 px and 390 px | 0 px |
| Cisco addressing table at 390 px | rows restacked as blocks, explicit table roles kept; source buttons ≥ 44 px high |

## Unchanged

`app/features/network-scene/`, `ancien-portfolio/` and the four legacy PNGs in
`public/assets/images/projects/` are untouched.

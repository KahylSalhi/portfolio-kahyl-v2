# Contract: Local media preparation process

**Feature**: `002-direction-artistique` | **Date**: 2026-12-10

## Commands

| Command | Where it runs | Purpose |
|---|---|---|
| `npm run media:build -- --export <path>` | Owner's machine only | Generate the published WebP images, `app/data/generated/project-media.json` and `scripts/media/media-audit.json` |
| `npm run media:verify` | Anywhere (also inside `npm test`) | Re-check versioned outputs without private inputs |

`media:build` is never called by `build`, `dev`, `typecheck`, `test` or by Vercel.

## Inputs of `media:build`

| Input | Required | Default |
|---|---|---|
| `--export <path>` | Yes | — (no default, so a stale export is never picked silently) |
| `--masked-dir <path>` | No | `docs/galerie-validation/copies-masquees` |
| `--masks <path>` | No | `docs/galerie-validation/outils/masques.json` |
| `--legacy-dir <path>` | No | `ancien-portfolio/images` (read-only) |
| `--selection <path>` | No | `app/data/project-galleries.json` (used for negative checks on a copy) |
| `app/data/project-galleries.json` | Yes | versioned selection |

All inputs are opened read-only. The script never writes inside `ancien-portfolio/`,
`document-valider/` or `docs/galerie-validation/`.

## Outputs (written only if every guard passes)

```text
public/assets/images/projects/<slug>/<id>-<width>.webp   (one or two per capture)
app/data/generated/project-media.json
scripts/media/media-audit.json
```

Outputs are produced in a temporary folder, then swapped in. Files under
`public/assets/images/projects/<slug>/` that are not in the new set are removed from those
seven sub-folders only; the four legacy PNGs at the root of `public/assets/images/projects/`
are never touched.

## Guards (any failure ⇒ exit code 1, nothing written)

| Code | Guard |
|---|---|
| E01 | Export missing, unreadable, or not matching the ValidationExportEntry shape |
| E02 | A selected `source` is absent from the export, or its decision is not `valide` |
| E03 | A selected `source` or `id` is in the permanently excluded list |
| E04 | A masked entry has no masked copy, its verification is not `ok`, or its source resolves under `ancien-portfolio/` |
| E05 | `masked` in the selection disagrees with the export category |
| E06 | A mask area is not uniform in an encoded variant (tolerance 6 per channel, area shrunk by 2 px) |
| E07 | An encoded file contains a RIFF chunk other than `VP8 `, `VP8L`, `VP8X`, `ALPH` |
| E08 | Two selected sources are pixel-identical, or an `id` is duplicated |
| E09 | The selection names a slug outside the seven projects, or a `previewId` that is not one of the project's ids (the expected counts 8, 4, 5, 2, 4, 5, 7 are asserted by unit tests, so a future validated capture only needs a selection and test update) |
| E10 | A variant would be wider than its source |

Messages name the capture and the guard, never a masked value.

## Encoding rules

- `full` variant: source width capped at 1600 px; `medium` variant: 960 px when the source
  is wider than 1200 px, kept only if it is at least 25 % smaller than the full variant
  (downscaled text screenshots lose their compact palette and can get heavier).
- For each variant: encode lossless and lossy (quality 86, effort 6, smart subsampling);
  keep lossless unless lossy is at least 25 % smaller. Record the chosen mode per variant.
- Masked captures are always lossless: lossy encoding shifts mask edges by up to 10 levels,
  lossless keeps every mask pixel exactly at the fill color (measured deviation 0).
- Fully opaque sources lose their unused alpha channel. No metadata is written (no
  `withMetadata`, no ICC profile); colors are converted to sRGB.

## `media:verify` (versioned outputs only)

Fails if any of the following is true:
- a file under `public/assets/images/projects/<slug>/` is not listed in the audit, or a
  listed file is missing;
- a file's SHA-256 differs from the audit;
- a file contains a RIFF chunk outside the allowed list;
- `project-media.json` and the audit disagree on dimensions or paths;
- a gallery `source` or `id` belongs to the excluded list;
- any file under `app/`, `scripts/media/` (except the build script's input defaults) or
  `public/` references `document-valider`, `galerie-validation` or `ancien-portfolio`.

## Exit codes

`0` success · `1` guard failure (nothing written) · `2` usage error (missing `--export`).

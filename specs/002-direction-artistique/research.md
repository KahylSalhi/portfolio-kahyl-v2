# Research: Direction artistique définitive et galeries de preuves des projets

**Feature**: `002-direction-artistique` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

Each decision lists what was chosen, why, and the alternatives considered. Measurements were
taken on 2026-12-10 on the 35 selected captures (read-only).

## R1 — Image encoder for the local preparation process

- **Decision**: Use `sharp` as a **devDependency**, called only by the local preparation
  script. It is never imported by application code and never runs during the site build.
- **Rationale**: It encodes WebP both lossy and lossless with explicit controls (quality,
  effort, near-lossless), never copies metadata unless asked, decodes raw pixels for the
  masked-area check, and installs from prebuilt binaries on Windows and on Vercel's Linux
  image. One tool covers encoding, resizing and verification.
- **Alternatives considered**:
  - Chromium canvas through the Playwright already installed: no new dependency, but no
    explicit lossless or near-lossless control and no direct pixel access outside a page.
    Kept as the fallback if the owner refuses the new dependency.
  - `cwebp` binary: not installed, would add a non-npm prerequisite to the owner's machine.
  - `@squoosh/lib`: unmaintained.
- **Owner approval required**: adding a dependency (task T002).

## R2 — Encoding strategy per capture

- **Decision**: For each capture, encode a lossless WebP and a lossy WebP (quality 86,
  effort 6) at the published width, and keep the lossless one unless the lossy one is at
  least 25 % smaller. Never upscale. Publish a `full` variant at the original width capped
  at 1600 px, and a `medium` variant at 960 px only when the original is wider than 1200 px.
- **Rationale**: Measured with a lossy-only encoder, flat UI captures shrink a lot
  (VigilFlow 595 KB → 164 KB) but text on a white background grows (`config-rip.png`
  59 KB → 81 KB, `ping-cisco.png` 46 KB → 64 KB) and loses sharpness. Lossless WebP keeps
  terminal and code text pixel-exact and is usually smaller than PNG for flat colors. The
  rule picks the right mode per image without manual tuning. Measured total for the
  35 captures: 2.27 MB of sources; about 1.1–1.3 MB with lossy only, expected lower with the
  per-image rule (SC-006 target: at least 40 % smaller).
- **Alternatives considered**: a single global quality (degrades CLI captures or wastes
  bytes on UI captures); AVIF (better compression but slower encoding and visible blur on
  small text at equal size; WebP was required by the owner).

**Measured on 2026-12-10 (sharp 0.35.6)**: all 35 sources are opaque; lossless wins for
29 of 35 full variants (code and terminal captures: e.g. config-rip 10 KB lossless vs
85 KB lossy). Lossy at quality 86 was visually indistinguishable on terminal text at 1:1.
Masked captures are forced lossless (mask edge deviation up to 10 levels when lossy, 0 when
lossless). Result: 41 WebP files, 0.93 MB in total, 0.76 MB for full variants alone
(−66.6 % against 2.27 MB of sources).

## R3 — Separation between private inputs and versioned outputs

- **Decision**: Two committed, public files drive the site; private files are read only by
  the local script:

  | File | Versioned | Read by build | Content |
  |---|---|---|---|
  | `document-valider/*.json` | No (ignored) | No | Owner decisions |
  | `docs/galerie-validation/copies-masquees/*` and `outils/masques.json` | No (ignored) | No | Masked copies, mask areas |
  | `ancien-portfolio/images/*` | No (ignored) | No | Originals |
  | `app/data/project-galleries.json` | Yes | Yes | Published selection: project, stage, order, public id, caption, alt, source capture name |
  | `app/data/generated/project-media.json` | Yes (generated) | Yes | Per public id: variants, widths, heights, byte sizes |
  | `scripts/media/media-audit.json` | Yes (generated) | No (tests only) | Source name, masked or not, checks passed, SHA-256 per file |
  | `public/assets/images/projects/<slug>/<id>-<width>.webp` | Yes (generated) | Copied as static files | Final images |

- **Rationale**: The build reads only committed JSON and static WebP files, so a fresh clone
  without the private folders builds identically (FR-011, SC-003). JSON is readable by both
  the Node script and the app (Vite/TypeScript bundler resolution) without a TypeScript
  loader in the script. Public ids decouple public file names from legacy names.
- **Alternatives considered**: generating TypeScript (needs a formatter step, harder to
  diff); keeping captions in the private export (would make the build depend on it).

## R4 — Privacy guarantees and verification

- **Decision**: The script refuses to run unless every guard passes, and writes outputs to a
  temporary folder that replaces the published folder only at the end (atomic, FR-009).
  Guards:
  1. Each selected entry exists in the export with decision `valide`; refused, undecided
     and permanently excluded names (`projet-ia-interface`, `projet-ia-dns`, `projet-ia-ping`,
     `projet-ia-permission`, `vigilflow-login2`, `reseau-1`, `reseau-2`, `pp`,
     `photo-profil`, `bash-1`, `config-rip2`) are rejected by name.
  2. Category « Masquage nécessaire » ⇒ source must be the masked copy listed in
     `verification.json` with `ok: true`; any path under `ancien-portfolio/` is rejected.
  3. After encoding, every mask area (scaled to the variant, shrunk by 2 px for resampling)
     is checked to be uniform within a tolerance of 6 per channel.
  4. Each output WebP is parsed as RIFF; only `VP8 `, `VP8L`, `VP8X` and `ALPH` chunks are
     accepted (`EXIF`, `XMP `, `ICCP` rejected).
  5. No two selected sources are pixel-identical (duplicate guard).
- A unit test re-checks, without the private folders, that every file under
  `public/assets/images/projects/` that the site references is listed in the audit, matches
  its SHA-256, contains only allowed RIFF chunks, and that no public id or source name
  belongs to the excluded list (FR-012).
- **Alternatives considered**: checking only at generation time (a later manual copy could
  bypass it); stripping metadata with a separate tool (two tools, two failure modes).

## R5 — Enlarged view (lightbox)

- **Decision**: A small in-house component built on the native `<dialog>` element opened
  with `showModal()`, with Motion for the open/close/change transitions (disabled under
  reduced motion through the existing `MotionConfig`).
- **Rationale**: `showModal()` provides the modal focus trap, the inert background, Escape
  handling and the top layer natively; the remaining behavior (previous/next, arrows, swipe,
  counter, focus return, preloading neighbors) is about 150 lines. No third-party library
  weight, consistent with the constitution's lightweight and Motion requirements.
- **Alternatives considered**: PhotoSwipe or yet-another-react-lightbox (20–40 KB more,
  their own styling to override, less control over captions and focus return).
- **Details**: each inline capture is a link to its full-size WebP (works without JS,
  FR-019) enhanced into a button that opens the dialog; swipe uses pointer events with a
  50 px horizontal threshold and is ignored while the page is pinch-zoomed
  (`visualViewport.scale > 1`); `touch-action: pan-x pan-y pinch-zoom` keeps two-finger zoom
  (FR-018); no wrap at the ends (spec edge case).

**Implementation note (2026-12-10)**: swipe is read from touch events rather than pointer
events: with `touch-action: pan-x pan-y pinch-zoom` the browser claims horizontal pans and
cancels pointer streams, while touch events still report the gesture. Closing goes through
the dialog `cancel` event and the component's own handlers, never through the queued
`close` event, which could otherwise undo a quick reopening.

## R6 — Image delivery and layout performance

- **Decision**: `<img>` with `width`/`height` from the generated manifest, `srcset` with the
  `medium` and `full` variants, `sizes` matching the content column, `decoding="async"`,
  `loading="lazy"` for all captures except the first of the gallery. The lightbox preloads
  only the previous and next `full` variants.
- **Rationale**: Reserved space prevents layout shift (SC-007); phones fetch the 960 px
  variant; the first screen of a case study stays under the 150 KB image budget (SC-006).
- **Inline size rule (FR-015, SC-005)**: one capture per row at
  `width: min(100%, <original width>px)`; code and terminal captures are never placed side
  by side on desktop. Very wide captures (`projet-linux-test2`, 1866 × 308) span the full
  content column.

## R7 — Art direction translation

- **Decision**:
  - **A « Le Fil »** for case studies, the project index and below the home opening: the
    existing vertical thread becomes the backbone; gallery stages are nodes on the thread
    (« Présentation », « Code ou configuration », « Exécution et résultats »), followed by
    Contexte, Démarche, Résultat and Limites. Coral marks only limitations and items to
    confirm.
  - **B inspiration** on the home page only: a full-bleed charcoal opening at viewport
    height on desktop, large « BUILDING CONNECTIONS » title, the unchanged 3D scene and its
    three controls placed inside it, then a clear transition into the ivory thread of A. The
    rack-rail texture of mockup B is not reused (it reads as decoration).
  - **C elements** on the Cisco case study only: a « Plan d'adressage vérifié » block
    (devices, interfaces, addresses, RIP networks, ping results) where every value cites its
    capture, and Router2 is marked « configuration non capturée ».
- **Rationale**: Matches the owner's final choice and the mockups in
  `docs/exploration-visuelle/`; keeps one memorable element per page (the thread on inner
  pages, the dark opening on the home page) and avoids generic card grids.
- **Alternatives considered**: a masonry or card grid gallery (generic, crops screenshots);
  a C-style full topology map for all projects (data unverified outside Cisco).

## R8 — Verified Cisco values (from published captures)

| Item | Value | Source capture |
|---|---|---|
| Router0 G0/0 | 192.168.1.1/24 | `config-rip.png` |
| Router0 S0/3/0 | 10.0.0.1/24, clock rate 64000 | `config-rip.png` |
| Router0 RIP v2 | networks 192.168.1.0, 10.0.0.0; no auto-summary | `config-rip.png` |
| Router0 typing error | « no shurdown » rejected by IOS, then « no shutdown » | `config-rip.png` |
| Router3 S0/3/0 | 10.0.0.2/24 | `config-rip3.png` |
| Router3 S0/3/1 | 10.0.1.1/24, clock rate 64000 | `config-rip3.png` |
| Router3 G0/0 | 192.168.3.1/24 | `config-rip3.png` |
| Router3 RIP v2 | networks 192.168.3.0, 10.0.0.0, 10.0.1.0; no auto-summary | `config-rip3.png` |
| PC1 → 192.168.2.10 | 1 timeout, 3 replies, TTL 125 | `ping-cisco.png` |
| PC1 → 192.168.3.10 | 1 timeout, 3 replies, TTL 126 | `ping-cisco.png` |
| Router2 | configuration not captured | — |
| Topology | 3 × Cisco 2911 (Router0, Router3, Router2), PC1, PC2, PC3, serial links between routers | `topologie-cisco.png` |

TTL interpretation (PC initial TTL 128): 126 = 2 routers crossed (Router0, Router3),
125 = 3 routers crossed (Router0, Router3, Router2). Which PC owns 192.168.2.10 and
192.168.3.10 is not shown in a capture and is not stated.

## R9 — Constitution amendment for the coral accent

- **Decision**: Amend the constitution to version 1.1.0 (MINOR: materially expands the
  palette requirement) to allow a restrained coral accent `#FF7049` reserved for
  limitations, items to confirm and rare emphasis. The token already exists
  (`--color-coral` in `app/styles/tokens.css`) and is already used for « Détails à
  confirmer ».
- **Rationale**: The owner chose the accent on 2026-12-10; principle II lists a closed
  palette, so implementation relying on coral needs a documented amendment (Governance).
- **Owner approval required** (task T001).

## R10 — Legacy public PNGs

- **Decision**: The four PNGs in `public/assets/images/projects/` stop being referenced once
  the WebP gallery is in place, but are not deleted without the owner's approval (task T047).
- **Rationale**: The owner requires approval for any file deletion.

## R11 — Styles organization

- **Decision**: New styles go into dedicated files imported after `global.css`:
  `app/styles/gallery.css` (gallery and lightbox) and `app/styles/direction-a.css`
  (thread, case-study layout, home opening). Existing selectors in `global.css` are not
  removed automatically; any selector made obsolete is listed and checked for dynamic use
  before a separate, approved cleanup.
- **Rationale**: `global.css` is 5,054 lines; isolating the feature keeps review and
  rollback simple. Same BEM convention as spec 001.

# Feature Specification: Direction artistique définitive et galeries de preuves des projets

**Feature Branch**: `002-direction-artistique`

**Created**: 2026-12-10

**Status**: Draft — awaiting owner review before planning approval and implementation

**Input**: Owner decisions of 2026-12-10: final art direction (A « Le Fil » as the main structure, an inspiration from B to make the home page more immersive, elements of C for verified Cisco content); professional galleries built from the 36 captures validated in the private export `document-valider/inventaire-valide-2026-12-10.json`; masked copies used instead of sensitive originals; the four undecided `projet-ia-*` captures and the three refused captures never published; `config-rip2` kept as validated but published only if it adds a real correction step or technical information; Surveillance réseau, Diagnostic Linux and Gestionnaire Bash presented as completed demonstrations when the evidence justifies it; the VigilFlow « PC1 / Imprimante » inconsistency kept, captioned factually and documented as a known limitation; a local process that generates the authorized media so that only final WebP images and public data are versioned and the deployed build never depends on the private export.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Publish only authorized project media (Priority: P1)

The owner runs a local preparation process after reviewing captures. The process reads the private validation export, keeps only explicitly validated captures, uses the verified masked copy whenever a capture required masking, produces optimized web images without personal metadata, and records an audit of what was produced. Only the resulting images and the public data needed by the site are versioned. The private export, the review gallery and the original captures stay local and are never deployed.

**Why this priority**: No gallery can be built or published safely until the set of public images is produced in a way that cannot leak a sensitive original, an undecided capture or a refused capture.

**Independent Test**: Run the process with the private export, then inspect the produced files, the audit and the versioned changes; build the site from a clean copy of the repository that does not contain the export, the review gallery or the legacy portfolio, and confirm the build succeeds and contains the same images.

**Acceptance Scenarios**:

1. **Given** the private export with 36 validated, 3 refused and 4 undecided captures, **When** the owner runs the preparation process, **Then** exactly the 35 captures selected for publication are produced (the 36 validated minus `config-rip2`, an exact duplicate of `config-rip3`), and no refused or undecided capture is produced.
2. **Given** a validated capture whose category is « Masquage nécessaire », **When** it is prepared, **Then** the published image is derived from its masked copy whose verification passed, and the masked areas are still uniformly covered in the published image.
3. **Given** a validated capture whose masked copy is missing, fails verification, or whose export entry points to an original, **When** the process runs, **Then** it stops with a clear message, and no published image or audit is changed.
4. **Given** the produced images, **When** their contents are inspected, **Then** none contains EXIF, XMP, ICC, text or date metadata, and each matches the fingerprint recorded in the audit.
5. **Given** a fresh clone of the repository without `document-valider/`, `docs/galerie-validation/` or `ancien-portfolio/`, **When** the site is built, **Then** the build succeeds and the deployed output contains every gallery image and none of those folders' files.

---

### User Story 2 - Read a project's evidence as a staged gallery (Priority: P1)

A recruiter or a jury member opens a project case study and finds the real captures of the work, grouped into the stages « Présentation », « Code ou configuration » and « Exécution et résultats ». Each capture is shown large enough to read the technical content, has a precise caption, and can be enlarged. In the enlarged view, the visitor moves between captures with buttons, the keyboard arrows or a swipe, sees the position (for example « 3 / 8 ») and the caption, and closes the view to return exactly where they were.

**Why this priority**: The galleries are the main evidence of technical skills; they turn claims into verifiable proof.

**Independent Test**: On each of the seven case studies, check the order and count of captures per stage, read a code capture at its inline size on desktop, open the enlarged view by mouse, keyboard and touch, navigate to every capture, close it, and confirm focus returns to the capture that opened it.

**Acceptance Scenarios**:

1. **Given** a case study, **When** it loads, **Then** its captures appear in the published order, under stage headings, and a stage with no capture is not shown.
2. **Given** a desktop visitor, **When** they view a code or terminal capture inline, **Then** its text is displayed at no less than its original pixel size up to the width of the content column, without upscaling beyond the original.
3. **Given** a capture, **When** the visitor activates it with a click, Enter or Space, **Then** an enlarged view opens with the capture, its caption, its position and controls to go to the previous and next capture and to close.
4. **Given** the enlarged view, **When** the visitor presses Left or Right, or swipes horizontally on a touch screen, **Then** the previous or next capture of the same project is shown; at the first or last capture the corresponding control is unavailable.
5. **Given** the enlarged view, **When** the visitor presses Escape, uses the close control, or taps outside the image, **Then** the view closes and focus returns to the capture that opened it.
6. **Given** a phone held upright, **When** a very wide capture such as `projet-linux-test2` is enlarged, **Then** the visitor can zoom with two fingers or open the full-size image to read it.
7. **Given** a visitor without JavaScript, **When** they activate a capture, **Then** the full-size image opens, so no capture is unreachable.
8. **Given** reduced motion is requested, **When** the enlarged view opens, closes or changes capture, **Then** it does so without animation.

---

### User Story 3 - Trust the facts shown for each project (Priority: P2)

A visitor reads statuses, captions and limitations that match exactly what the captures prove. Surveillance réseau, Diagnostic Linux and Gestionnaire Bash are presented as completed demonstrations because the captures show both the script and its execution; nothing beyond the captures is claimed (no deployment, no scheduled monitoring, no professional use). The Cisco case study describes the configurations and tests visible in the captures and states what was not captured. VigilFlow keeps its historical capture with the « PC1 / Imprimante » inconsistency and lists it among the prototype's known limitations. The diagnostic assistant states that its code captures come from its first prototype.

**Why this priority**: The constitution requires every public claim to be supported by reviewed evidence; galleries make inaccurate text immediately visible.

**Independent Test**: For each statement listed in the content contract, find the capture that proves it; confirm that no statement lacks a source and that each known limitation is displayed.

**Acceptance Scenarios**:

1. **Given** the three Bash projects, **When** their case studies and project cards are displayed, **Then** their status reads « Démonstration réalisée » and their limitations state the execution environment and what the captured script does not do.
2. **Given** the Cisco case study, **When** it is displayed, **Then** it describes the interfaces, RIP v2 networks and ping results visible in the captures, mentions the corrected typing error, and states that Router2's configuration and the original simulation file were not captured.
3. **Given** the VigilFlow gallery, **When** the equipment list is displayed, **Then** its caption mentions that « PC1 » is typed « Imprimante » in the demonstration data, and the limitations section lists this inconsistency.
4. **Given** the diagnostic assistant gallery, **When** its code captures are displayed, **Then** their captions state that they come from the first prototype, while the interface and result captures come from the current version.

---

### User Story 4 - Explore a case study in the « Le Fil » direction (Priority: P2)

Each case study follows direction A: a vertical thread connects the title, the key facts (status, tools, available evidence), the gallery stages and the sections Contexte, Démarche, Résultat and Limites. The Cisco case study adds direction C elements: a verified addressing and routing summary built only from values visible in the captures, with the missing Router2 configuration shown as not captured rather than guessed.

**Why this priority**: The galleries need a page structure that gives them room and sequence; the Cisco summary showcases network skills without inventing data.

**Independent Test**: Open each case study on desktop and at 390 px width; confirm the thread, stage markers and sections are present and readable, and that every value in the Cisco summary appears in a published capture.

**Acceptance Scenarios**:

1. **Given** any case study, **When** it loads, **Then** the thread links the header, the gallery stages and the content sections in reading order, without hiding or overlapping content at any supported width.
2. **Given** the Cisco case study, **When** the addressing summary is displayed, **Then** each value is traceable to a named published capture, and Router2 is marked « configuration non capturée ».
3. **Given** the « Preuves disponibles » fact, **When** it is displayed, **Then** it lists the number of captures per stage rather than a generic statement.

---

### User Story 5 - Enter an immersive, distinctive home page and project index (Priority: P3)

A visitor arriving on the home page meets an immersive dark opening inspired by direction B, built around the unchanged « BUILDING CONNECTIONS » title and the existing 3D network scene, then continues into the light editorial thread of direction A. The project index lists the seven projects on the same thread, with their status and a preview taken from their published gallery.

**Why this priority**: It completes the final art direction, but the galleries and truthful content deliver value without it.

**Independent Test**: Load the home page and the project index on desktop and mobile, with and without reduced motion and with the 3D scene unavailable; confirm the title is unchanged, the scene and its fallback still work, and every project links to its case study.

**Acceptance Scenarios**:

1. **Given** the home page, **When** it loads, **Then** the title reads exactly « BUILDING CONNECTIONS », the opening uses the dark immersive treatment, and the 3D scene, its three controls and its non-3D fallback behave as before.
2. **Given** the project index, **When** it loads, **Then** the seven projects appear on the thread with their current status, and each preview image comes from that project's published gallery.
3. **Given** a 390 px wide screen, **When** the home page and index are displayed, **Then** there is no horizontal overflow and every call to action remains reachable.

---

### Edge Cases

- A capture fails to load: its space stays reserved, its caption remains, and the enlarged view shows a short message with a link to try the full-size image.
- A project has a single stage (for example Surveillance réseau: code and execution only, no presentation capture): only the stages with captures are shown, and numbering follows the visible stages.
- A very wide or very tall capture: it is never cropped; inline it fits the column, enlarged it fits the screen and can be zoomed.
- The visitor reaches the last capture and presses Right: nothing happens and the « suivante » control is unavailable; there is no silent wrap to the first capture.
- The visitor opens the enlarged view, then resizes or rotates the device: the current capture stays shown and fitted.
- The owner later validates one of the four `projet-ia-*` captures: it is published only after the export is updated, it is added to the published selection and the process runs again; nothing else changes.
- The export is renamed, moved or contains an unknown file name: the process reports it and publishes nothing new.
- A capture appears twice in the published selection, or two selected captures are pixel-identical: the process refuses the selection.

## Requirements *(mandatory)*

### Functional Requirements

**Authorized media preparation**

- **FR-001**: The preparation process MUST read the decisions from a private validation export given by the owner, and MUST publish a capture only if its decision is « valide » and it is part of the published selection.
- **FR-002**: The published selection MUST contain exactly the 35 captures listed in the gallery content contract; `config-rip2` MUST stay out of it because it shows the same Router3 configuration as `config-rip3` without additional information.
- **FR-003**: For every capture in the category « Masquage nécessaire », the process MUST use the masked copy whose verification passed, MUST refuse any original file for it, and MUST confirm that the masked areas remain uniformly covered in the published image.
- **FR-004**: The process MUST refuse refused captures, undecided captures (including the four `projet-ia-*` captures), the second laboratory captures (`reseau-1`, `reseau-2`), the portrait (`pp.jpeg`, `photo-profil.jpeg`) and `bash-1.jpeg`, even if a later export or selection lists them by mistake.
- **FR-005**: Published images MUST be in WebP format, MUST contain no EXIF, XMP, ICC, text or date metadata, and MUST NOT be upscaled beyond the original pixel size.
- **FR-006**: Text-heavy captures MUST remain sharp: for each capture the process MUST keep the encoding that preserves legibility at the smallest size, never a version that is visibly degraded or heavier than a legible alternative.
- **FR-007**: The process MUST provide a smaller variant for captures wider than typical phone displays need, so phones do not download the largest version first.
- **FR-008**: The process MUST write an audit listing, for each published image, its source capture name, whether a masked copy was used, its dimensions, its size and a fingerprint; the audit MUST contain no sensitive value.
- **FR-009**: The process MUST be atomic: if any check fails, no published image, public data or audit is modified.
- **FR-010**: Only the published WebP images, the public gallery data and the audit MAY be versioned; the private export, the review gallery, the masked copies and the originals MUST remain excluded from Git and from deployment uploads.
- **FR-011**: The site build MUST NOT read the private export, the review gallery, the masked copies or `ancien-portfolio/`, and MUST succeed without them.
- **FR-012**: An automated check MUST fail if a published project image is missing from the audit, differs from its recorded fingerprint, contains metadata, or corresponds to an excluded capture.

**Galleries**

- **FR-013**: Each of the seven case studies MUST display its published captures grouped into the stages « Présentation », « Code ou configuration » and « Exécution et résultats », in the order defined by the gallery content contract; empty stages MUST NOT be displayed.
- **FR-014**: Each capture MUST have a precise caption and a text alternative as defined in the gallery content contract; captions MUST state when a value was masked.
- **FR-015**: Inline captures MUST be displayed at no less than their original pixel width up to the content column width, without cropping or upscaling.
- **FR-016**: Activating a capture by pointer, Enter or Space MUST open an enlarged view showing the capture, its caption and its position within the project gallery.
- **FR-017**: The enlarged view MUST offer previous, next and close controls; MUST support Left, Right and Escape keys and horizontal swipe; MUST keep keyboard focus inside the view while open; and MUST return focus to the capture that opened it when closed.
- **FR-018**: The enlarged view MUST allow two-finger zoom on touch screens and MUST offer a link to open the full-size image.
- **FR-019**: Without JavaScript, activating a capture MUST open its full-size image.
- **FR-020**: Space for each capture MUST be reserved before it loads so content does not jump; captures below the first screen MUST load only when needed; the enlarged view MUST prepare only the next and previous captures.
- **FR-021**: All gallery motion MUST be disabled when reduced motion is requested.

**Content accuracy**

- **FR-022**: Surveillance réseau, Diagnostic Linux and Gestionnaire Bash MUST be presented with the status « Démonstration réalisée », and their summaries, results and limitations MUST be replaced with the wording of the content contract, which is limited to what the captures show.
- **FR-023**: The Cisco case study MUST describe only configurations and tests visible in the published captures, MUST mention the corrected « no shurdown » typing error, and MUST state that Router2's configuration and the original simulation file were not captured.
- **FR-024**: The VigilFlow equipment capture MUST be published unaltered with a factual caption, and the inconsistency « PC1 » typed « Imprimante » MUST appear in VigilFlow's limitations.
- **FR-025**: Captions of the diagnostic assistant's code captures MUST state that they come from the first prototype.
- **FR-026**: The previous wrong alternative texts (« PC1 », « PC3 » for router configurations) MUST NOT be reused.

**Art direction**

- **FR-027**: Case studies, the project index and the home page MUST follow direction A « Le Fil » as their main structure: a vertical thread linking sections in reading order, generous space, oversized typography, ivory, charcoal and electric blue, and a restrained coral accent reserved for limitations and items to confirm.
- **FR-028**: The home page opening MUST use a dark, immersive treatment inspired by direction B while keeping the title « BUILDING CONNECTIONS » unchanged, Space Grotesk, Inter and IBM Plex Mono, and the existing 3D scene and its behavior unmodified.
- **FR-029**: Direction C elements MUST be used only for Cisco content and MUST show only values traceable to published captures; unknown values MUST be labeled as not captured.
- **FR-030**: The design MUST avoid generic card grids, decorative gradients, glassmorphism and repeated generic entrance animations; the electric-blue thread MUST NOT be repeated as decoration outside its structural role.

**Non-regression**

- **FR-031**: The seven projects, their routes, the navigation, the 3D scene with its fallback, and all existing pages MUST remain available and keep passing their existing checks, updated only where this specification changes content.
- **FR-032**: No file under `ancien-portfolio/` MUST be modified, served or bundled.

### Key Entities

- **Validation export (private)**: The owner's decisions per capture: file name, project, category, file to publish, decision (valide, refuse, a-decider), note and decision date. Read locally by the preparation process only.
- **Published selection**: The public, versioned list of captures chosen for galleries, with project, stage, order, caption and text alternative. Contains no sensitive value.
- **Published media**: The WebP image (and its smaller variant when needed) produced for one capture, with dimensions and size.
- **Media audit**: The versioned record of each published image: source capture name, masked copy used or not, dimensions, size, fingerprint and the checks passed.
- **Gallery stage**: One of « Présentation », « Code ou configuration », « Exécution et résultats »; groups a project's captures.
- **Verified addressing summary (Cisco)**: Devices, interfaces, addresses, RIP networks and ping results, each linked to the capture that shows it; unknown items marked as not captured.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 35 of 35 selected captures are published across the seven case studies, and 0 refused, undecided, excluded or unmasked sensitive captures are present in the deployed site.
- **SC-002**: 100 % of published images pass the metadata and fingerprint check, and 100 % of masked areas remain uniformly covered.
- **SC-003**: A clean build without the private export, the review gallery and the legacy portfolio succeeds on the first attempt.
- **SC-004**: Every published capture can be reached and enlarged using only the keyboard, and focus returns to its origin after closing, in 100 % of attempts across the seven case studies.
- **SC-005**: On a desktop at 1440 px, the text of every code, configuration and terminal capture is readable inline without enlarging (displayed at its original pixel size or larger up to the column width).
- **SC-006**: The combined size of published gallery images is at least 40 % smaller than the 2.27 MB of selected source captures, and images loaded before the visitor scrolls on a 390 px phone total less than 150 KB per case study.
- **SC-007**: No case study shifts its content when images load, and no page shows horizontal overflow at 390 px.
- **SC-008**: Automated accessibility checks report no serious or critical violations on the home page, the project index and the seven case studies.
- **SC-009**: Every factual statement added or changed for the projects is traceable to a named published capture in the content contract.

## Assumptions

- The three projects moving to « Démonstration réalisée » use the existing « working demo » status category already used by the password checker; no new status category is created.
- `vigilflow-ajout-machine` and `vigilflow-dashboard` are both published: they show different states (empty form versus a switch being added), so they are not unnecessary duplicates.
- The existing 3D scene files are not modified; the B-inspired immersion is achieved through the layout, color and typography around the scene.
- Closing the enlarged view with the phone's system back button is not required; Escape, the close control and tapping outside are.
- The four legacy PNG copies already in the public folder stay in place until the owner approves their removal; the site stops referencing them once the WebP versions are published.
- The masked copies produced on 2026-12-10 and their verification report remain available locally when the preparation process runs.
- The constitution's restricted palette (ivory, charcoal, electric blue) is amended to include the restrained coral accent the owner chose, through the Spec Kit amendment process, before implementation relies on it.
- Pages other than the home page, the project index and the case studies receive only the shared visual foundation (navigation, typography, palette); their content and structure are out of scope.
- No deployment is part of this feature; the owner decides when to push and deploy.

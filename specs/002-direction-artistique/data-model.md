# Data Model: Direction artistique définitive et galeries de preuves des projets

**Feature**: `002-direction-artistique` | **Date**: 2026-12-10

Private entities are read only by the local preparation script. Public entities are versioned
and read by the site or its tests.

## Private input (never versioned, never read by the build)

### ValidationExportEntry — `document-valider/inventaire-valide-*.json`

| Field | Type | Rule |
|---|---|---|
| `fichier` | string | Legacy capture file name; unique in the export |
| `projet` | string | Project title at review time |
| `categorie` | `"Publiable"` \| `"Masquage nécessaire"` \| `"À exclure ou confirmer"` | |
| `fichier_a_publier` | string | `ancien-portfolio/images/<name>` for « Publiable », `copies-masquees/<name>-masque.png` for « Masquage nécessaire », empty otherwise |
| `decision` | `"valide"` \| `"refuse"` \| `"a-decider"` | Only `valide` can be published |
| `note`, `date_decision`, `provenance`, `role`, `verification` | string | Informational |

Wrapper: `{ exporte_le: ISO date, images: ValidationExportEntry[] }`. The script rejects an
export whose entries do not have exactly these ten fields or contain duplicate `fichier`.

### MaskDefinition — `docs/galerie-validation/outils/masques.json` (local)

`{ [sourceFile]: { fill: "#rrggbb", raison: string, rects: [x, y, w, h][] } }`, plus the
verification report `copies-masquees/verification.json` with `ok: true` per masked copy.

## Public, versioned

### GallerySelection — `app/data/project-galleries.json`

```text
{
  "version": 1,
  "projects": [
    {
      "slug": ProjectSlug,                 // one of the 7 existing slugs
      "previewId": PublicMediaId,          // shown on the project index and home
      "items": GalleryEntry[]              // in display order
    }
  ]
}
```

### GalleryEntry

| Field | Type | Rule |
|---|---|---|
| `id` | string | Public id, kebab-case, unique across all projects, `^[a-z0-9]+(-[a-z0-9]+)*$` |
| `source` | string | Legacy capture file name; must be `valide` in the export; never in the excluded list |
| `stage` | `"presentation"` \| `"code"` \| `"execution"` | Displayed as « Présentation », « Code ou configuration », « Exécution et résultats » |
| `caption` | string | 1–2 sentences, French, max 320 characters; states masked values when `masked` |
| `alt` | string | French, max 160 characters, describes what is visible, no « image de » |
| `masked` | boolean | Must equal (`categorie` = « Masquage nécessaire ») in the export |

Validation rules:
- Items of a project are ordered by stage (`presentation` → `code` → `execution`), then by
  array order; a stage may be empty.
- Exactly 35 entries overall; counts per project: password-checker 8, cisco-rip 4,
  system-network-diagnostic 5, network-monitor 2, linux-diagnostic 4, vigilflow 5,
  bash-user-manager 7.
- `previewId` must be an `id` of the same project.

### PublishedMedia — `app/data/generated/project-media.json` (generated)

```text
{ "version": 1, "generatedAt": ISO date,
  "media": { [PublicMediaId]: {
      "width": number, "height": number,           // of the full variant
      "variants": [ { "width": number, "height": number, "src": "/assets/images/projects/<slug>/<id>-<width>.webp", "bytes": number,
                      "mode": "lossless" | "lossy" } ]
  } } }
```

Rules: `variants` sorted by width; the largest width ≤ 1600 and ≤ the source width; a
960 px variant exists only if the source is wider than 1200 px and the 960 px file is at
least 25 % smaller than the full variant; every `src` exists under `public/`; masked
captures are always `lossless`.

### MediaAudit — `scripts/media/media-audit.json` (generated)

```text
{ "version": 1, "generatedAt": ISO date, "exportDate": ISO date,
  "excluded": string[],                             // names refused by rule
  "totals": { "captures": number, "files": number, "sourceBytes": number, "publishedBytes": number },
  "files": [ { "id": PublicMediaId, "source": string, "masked": boolean,
               "src": string, "width": number, "height": number, "bytes": number, "mode": string,
               "sha256": hex, "riffChunks": string[],
               "checks": { "metadataFree": true, "masksUniform": true | null, "noUpscale": true } } ] }
```

Rules: one record per published file (variant); no path outside `public/`; no value taken
from masked areas; `masksUniform` is `null` only when `masked` is false.

### Project (existing, `app/data/projects.ts`) — changes

| Field | Change |
|---|---|
| `status` | `"working-demo"` for `network-monitor`, `linux-diagnostic`, `bash-user-manager` |
| `statusLabel` | « Démonstration réalisée » for the same three |
| `summary`, `caseStudy`, `results`, `limitations` | Replaced for the three projects, `cisco-rip`, `vigilflow` and `system-network-diagnostic` with the wording of [contracts/gallery-content.md](./contracts/gallery-content.md) |
| `media` | Removed from the four projects that use it; galleries come from `GallerySelection` + `PublishedMedia` |
| `mediaIds` | Set to the project's gallery ids (keeps the existing field meaningful) |

### VerifiedAddressingPlan — `app/data/cisco-rip-evidence.ts`

| Field | Type | Rule |
|---|---|---|
| `device` | `"Router0"` \| `"Router3"` \| `"Router2"` \| `"PC1"` | |
| `kind` | `"interface"` \| `"rip"` \| `"ping"` \| `"not-captured"` | |
| `label` | string | e.g. « G0/0 », « RIP v2 », « ping 192.168.3.10 » |
| `value` | string | Exact value from the capture (see research R8) |
| `sourceId` | PublicMediaId | Must be a `cisco-rip` gallery id; absent only for `not-captured` |

## Relationships

```text
ValidationExportEntry (private) ──1:0..1── GalleryEntry ──1:1── PublishedMedia ──1:n── MediaAudit.files
Project ──1:n── GalleryEntry            Project(cisco-rip) ──1:n── VerifiedAddressingPlan ──n:1── GalleryEntry
```

## State of a capture

```text
a-decider ──owner──▶ valide ──selected──▶ published
    │                  │
    └──owner──▶ refuse  └──not selected (duplicate, e.g. config-rip2)──▶ validated, unpublished
```

A capture moves to « published » only when the preparation script runs and all guards pass.

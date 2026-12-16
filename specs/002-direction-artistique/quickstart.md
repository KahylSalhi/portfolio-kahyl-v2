# Quickstart: validating feature 002

**Feature**: `002-direction-artistique` | **Date**: 2026-12-10

## Prerequisites

- Node 26, dependencies installed (`npm install`), including the `sharp` devDependency
  once approved.
- On the owner's machine only: `document-valider/inventaire-valide-2026-12-10.json`, the
  masked copies and `masques.json` under `docs/galerie-validation/`.

## 1. Generate the authorized media (owner's machine)

```powershell
npm run media:build -- --export document-valider/inventaire-valide-2026-12-10.json
```

Expected: 35 captures processed, of which 9 come from masked copies whose mask areas are
checked in every variant; exit code 0; a summary of sizes. Run it a second time: same file list, no error.

Negative checks (each must exit 1 and change nothing — confirm with `git status`):
- a copy of the export where `config-rip.png` is set to `a-decider`;
- a copy of the selection that adds `vigilflow-login2.png` or `config-rip2.png`;
- a copy of the export where `linux-sup.png` points to `ancien-portfolio/images/linux-sup.png`.

## 2. Verify versioned outputs without private inputs

```powershell
npm run media:verify
npm test
```

Expected: audit, fingerprints, RIFF chunks, excluded names and gallery counts all pass.

## 3. Clean build without private folders

```powershell
git clone --no-hardlinks . ..\portfolio-kahyl-clean
cd ..\portfolio-kahyl-clean; npm ci; npm run typecheck; npm run build
```

Expected: build succeeds; `build/client/assets/images/projects/` contains the 7 gallery
folders; searching `build/` for `document-valider`, `galerie-validation`,
`ancien-portfolio` and `-masque` returns nothing. Delete the clean clone afterwards only
with the owner's approval.

## 4. Behavior checks

```powershell
npm run test:e2e
```

Covers, on desktop 1440 px and mobile 390 px:
- each case study shows its stages and captures in contract order;
- open by click, Enter and Space; navigate with buttons, arrows and swipe; ends disabled;
- Escape, close button and backdrop close the view; focus returns to the trigger;
- reduced motion: no transition; JavaScript disabled: the trigger opens the full image;
- Cisco addressing table values and Router2 « Configuration non capturée »;
- statuses « Démonstration réalisée » for the three Bash projects;
- home title « BUILDING CONNECTIONS », 3D scene controls and fallback;
- axe: no serious or critical violation; no horizontal overflow at 390 px.

## 5. Manual review by the owner

- Read every caption against its enlarged capture.
- Confirm no masked value is visible in any published image.
- Confirm `git status` lists no file from `document-valider/`, `docs/galerie-validation/`
  or `ancien-portfolio/`, and `git diff --stat` shows no change under
  `app/features/network-scene/`.

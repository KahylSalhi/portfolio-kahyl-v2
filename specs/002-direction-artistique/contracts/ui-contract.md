# Contract: Galleries, enlarged view and final art direction

**Feature**: `002-direction-artistique` | **Date**: 2026-12-10

Supersedes the « Content and media » rule of
`specs/001-portfolio-bts-sisr/contracts/ui-contract.md` that limited projects to one
reviewed image; every other rule of contract 001 still applies.

## Routes (unchanged)

`/`, `/projets`, `/profil`, `/veille-technologique`, `/ecole`, `/contact`,
`/projets/:slug` for the seven slugs. All remain pre-rendered.

## Case study page `/projets/:slug`

Reading order along the thread (direction A):

1. Back link « Tous les projets ».
2. Header: path label, title, summary; facts list: Statut, Outils, Preuves disponibles.
   « Preuves disponibles » lists counts per stage, e.g. « 1 présentation · 3 code ·
   4 exécution ».
3. Gallery: one `<section>` per non-empty stage, heading level 2:
   « Présentation », « Code ou configuration », « Exécution et résultats ». Each stage is a
   node on the thread.
4. Cisco only: « Plan d'adressage vérifié » (see below), after the gallery.
5. Sections Contexte, Démarche, Résultat, Limites (Limites in coral).
6. Previous / next project.

### Inline capture

```html
<figure class="gallery__item">
  <a class="gallery__trigger" href="{full variant}" data-gallery-index="{n}">
    <img src="{full}" srcset="{medium} 960w, {full} {w}w" sizes="(min-width: 1100px) 960px, 100vw"
         width="{w}" height="{h}" alt="{alt}" loading="lazy|eager" decoding="async">
  </a>
  <figcaption>{caption}</figcaption>
</figure>
```

- The link works without JavaScript (full-size image). With JavaScript, activation opens
  the enlarged view instead; the link keeps an accessible name « Agrandir : {alt} ».
- Only the first capture of the page uses `loading="eager"`.
- Displayed width: `min(100%, {w}px)`, one capture per row; never cropped
  (`object-fit` not used to crop). `sizes` is `(min-width: 80rem) 68rem, calc(100vw - 5rem)`,
  the gallery column being at most 68rem wide.
- The gallery region carries `data-interactive="true"` once hydrated; before that the
  triggers behave as plain links.

## Enlarged view

| Aspect | Contract |
|---|---|
| Element | Native modal dialog (`showModal()`), labelled by the capture caption, full-screen charcoal background |
| Content | Image (full variant), caption, position « {i} / {n} », link « Ouvrir l'image en taille réelle » |
| Controls | « Précédente », « Suivante », « Fermer » buttons with visible focus; unavailable (disabled) at the ends |
| Keys | Left / Right: previous / next · Escape: close · Tab and Shift+Tab cycle inside the dialog |
| Touch | Horizontal swipe ≥ 50 px changes capture when the page is not zoomed; two-finger zoom allowed |
| Pointer | Click on an empty area around the image and text closes |
| Focus | Moves into the dialog on open; on close, returns to the trigger of the capture shown last (the originating one when the user did not navigate) |
| Announcements | After a navigation, « Capture i sur n » and the caption are announced through a polite live region |
| Loading | Previous and next full variants are preloaded; on error, message « Cette capture n'a pas pu être chargée. » plus the full-size link |
| Motion | Short fade/scale through Motion; none when reduced motion is requested |
| Scroll | Page scroll is locked while open and restored on close |
| Size | The capture fits the free area without cropping or distortion; small captures are enlarged up to twice their natural size so that code stays readable |
| Ends | « Précédente » and « Suivante » carry `aria-disabled="true"` at the ends and stay focusable |

## Cisco « Plan d'adressage vérifié » (direction C)

- A table (accessible) and a compact diagram drawn from `VerifiedAddressingPlan`.
- Each row: appareil, interface ou test, valeur, capture source (link opening that capture
  in the enlarged view).
- Router2 row: « Configuration non capturée ». No inferred address is displayed.

## Project index `/projets`

- The seven projects on the thread, each with status, summary, technologies and the
  project's `previewId` capture (medium variant).
- Status legend: « Démonstration ou prototype » (blue), « Simulation » (outline),
  « Détails à confirmer » (coral) — the last one may become unused after the status
  changes and then is not displayed.

## Home page `/`

- Opening: full-bleed charcoal block, `min-height: 100svh` on desktop, title exactly
  « BUILDING CONNECTIONS », intro sentence, calls to action « Voir les projets » and
  « Me contacter », the existing 3D scene with its three controls (Routeur, Switch,
  Serveur) and its fallback. Files in `app/features/network-scene/` are not modified.
- Then the ivory thread of direction A: profile summary, two featured projects with their
  preview captures, closing call to action.

## Accessibility and responsiveness

- No horizontal overflow at 390 px on any page.
- Heading order without gaps; visible focus on every interactive element.
- Color contrast AA for text, including captions on ivory and text in the dark opening.
- axe: no serious or critical violation on `/`, `/projets` and the seven case studies.

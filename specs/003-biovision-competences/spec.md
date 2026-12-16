# Feature 003 — BioVision case study and developed skills

**Created**: 2026-12-17 · **Requested and approved by**: portfolio owner (direct request before the
mock oral; spec written with the implementation, which is an exception to constitution principle V).

## Scope

1. An eighth case study, `biovision`, « BioVision — Déploiement d'une infrastructure réseau
   virtualisée », status **Partiellement réalisé**.
2. A « Compétences développées » section on all eight case studies.

No redesign. Direction A « Le Fil », the seven existing projects and their galleries are unchanged.

## Requirements

- **FR-001**: Every case study lists 3 to 5 skills, each with one sentence on how the project
  exercised it. A skill is an ability, not a technology name.
- **FR-002**: For a project with a gallery, every skill cites at least one capture and opens it.
- **FR-003**: A learning drawn from a problem is shown only where the correction is documented
  (today: Cisco, the rejected `no shurdown` command).
- **FR-004**: No unfinished BioVision task (VLAN, inter-VLAN routing, DHCP relay, secondary DNS,
  six untested scopes, part of the pfSense rules and group assignments) is presented as a skill.
- **FR-005**: BioVision publishes no image. The sheet says so, and its diagram is labelled as
  rebuilt from the description, not as a capture.
- **FR-006**: No test account, user name or other personal identifier is published.
- **FR-007**: `/projets/biovision` is prerendered and reachable from the list and sibling links.
- **FR-008**: No level gauge, percentage or repeated generic card. No horizontal overflow at 360 px.

## Evidence and open points (owner to confirm)

- BioVision facts come from the owner's description. No capture is in the repository.
- The BTS blanc objectives are deduced from the owner's lists of done and unfinished work.
- No BioVision difficulty or correction was reported, so none is described.
- The Cisco sheet still says the individual contribution is to be confirmed.

## Acceptance

`npm run typecheck`, `npm test`, `npm run test:e2e` and `npm run build` pass.

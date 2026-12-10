/**
 * Captures that must never be published, whatever the validation export says.
 * Reasons: undecided by the owner (projet-ia-*), refused (vigilflow-login2, reseau-*),
 * duplicate without additional information (config-rip2), personal photos (pp,
 * photo-profil) and an image excluded by the owner (bash-1).
 */
export const EXCLUDED_CAPTURES = Object.freeze([
  "projet-ia-interface.jpg",
  "projet-ia-dns.jpg",
  "projet-ia-ping.jpg",
  "projet-ia-permission.jpg",
  "vigilflow-login2.png",
  "reseau-1.png",
  "reseau-2.png",
  "config-rip2.png",
  "pp.jpeg",
  "photo-profil.jpeg",
  "bash-1.jpeg",
]);

/** Base names (without extension), also refused as public ids or inside paths. */
export const EXCLUDED_STEMS = Object.freeze(
  EXCLUDED_CAPTURES.map((name) => name.replace(/\.[a-z]+$/i, "").toLowerCase()),
);

export function isExcludedCapture(name) {
  const stem = String(name).replace(/\.[a-z]+$/i, "").toLowerCase();
  return EXCLUDED_STEMS.includes(stem);
}

/** Strings that must never appear in versioned public files. */
export const PRIVATE_MARKERS = Object.freeze([
  "document-valider",
  "galerie-validation",
  "ancien-portfolio",
  "-masque",
]);

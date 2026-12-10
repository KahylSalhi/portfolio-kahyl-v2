#!/usr/bin/env node
/**
 * Re-checks the versioned media outputs without any private input (spec 002,
 * contracts/media-pipeline.md, « media:verify »). Also called by tests/unit/project-media.test.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isExcludedCapture, PRIVATE_MARKERS } from "./excluded-captures.mjs";
import { forbiddenWebpChunks, listWebpChunks, sha256, vp8xDeclaresMetadata, webpDimensions } from "./webp-inspect.mjs";

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TEXT_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".css", ".html", ".svg", ".txt", ".md", ".xml"]);

export const PROJECT_SLUGS = Object.freeze([
  "password-checker",
  "cisco-rip",
  "system-network-diagnostic",
  "network-monitor",
  "linux-diagnostic",
  "vigilflow",
  "bash-user-manager",
]);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

export function verifyProjectMedia({ root = DEFAULT_ROOT } = {}) {
  const errors = [];
  const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
  let audit, manifest, selection;
  try {
    audit = read("scripts/media/media-audit.json");
    manifest = read("app/data/generated/project-media.json");
    selection = read("app/data/project-galleries.json");
  } catch (error) {
    return [`lecture impossible : ${error.message}`];
  }

  const publicDir = path.join(root, "public");
  const audited = new Map(audit.files.map((file) => [file.src, file]));

  // Every published file is audited, and every audited file exists with the same content.
  for (const slug of PROJECT_SLUGS) {
    for (const file of walk(path.join(publicDir, "assets/images/projects", slug))) {
      const src = `/${path.relative(publicDir, file).split(path.sep).join("/")}`;
      if (!audited.has(src)) errors.push(`fichier publié absent du registre : ${src}`);
    }
  }
  for (const record of audit.files) {
    const file = path.join(publicDir, record.src);
    if (!fs.existsSync(file)) {
      errors.push(`fichier du registre introuvable : ${record.src}`);
      continue;
    }
    const buffer = fs.readFileSync(file);
    if (sha256(buffer) !== record.sha256) errors.push(`empreinte différente : ${record.src}`);
    try {
      const forbidden = forbiddenWebpChunks(buffer);
      if (forbidden.length) errors.push(`blocs interdits ${forbidden.join(",")} : ${record.src}`);
      if (vp8xDeclaresMetadata(buffer)) errors.push(`métadonnées déclarées : ${record.src}`);
      if (listWebpChunks(buffer).join() !== record.riffChunks.join()) errors.push(`blocs RIFF différents du registre : ${record.src}`);
      const { width, height } = webpDimensions(buffer);
      if (width !== record.width || height !== record.height) errors.push(`dimensions différentes du registre : ${record.src}`);
    } catch (error) {
      errors.push(`WebP invalide (${error.message}) : ${record.src}`);
    }
    if (buffer.length !== record.bytes) errors.push(`taille différente du registre : ${record.src}`);
    if (record.masked && record.checks.masksUniform !== true) errors.push(`masquage non contrôlé : ${record.src}`);
    if (record.masked && record.mode !== "lossless") errors.push(`capture masquée encodée avec perte : ${record.src}`);
    if (record.width > 1600) errors.push(`largeur supérieure à 1600 px : ${record.src}`);
  }

  // Manifest, selection and audit agree.
  const selected = selection.projects.flatMap((project) => project.items.map((item) => ({ ...item, slug: project.slug })));
  for (const item of selected) {
    if (isExcludedCapture(item.source) || isExcludedCapture(item.id)) errors.push(`capture exclue dans la sélection : ${item.source}`);
    const media = manifest.media[item.id];
    if (!media) {
      errors.push(`média généré absent : ${item.id}`);
      continue;
    }
    for (const variant of media.variants) {
      const record = audited.get(variant.src);
      if (!variant.src.startsWith(`/assets/images/projects/${item.slug}/${item.id}-`)) errors.push(`chemin inattendu : ${variant.src}`);
      if (!record || record.id !== item.id || record.source !== item.source || record.masked !== item.masked) {
        errors.push(`manifeste et registre en désaccord : ${variant.src}`);
      } else if (record.width !== variant.width || record.height !== variant.height || record.bytes !== variant.bytes) {
        errors.push(`dimensions ou taille en désaccord : ${variant.src}`);
      }
    }
    const full = media.variants.at(-1);
    if (!full || full.width !== media.width || full.height !== media.height) errors.push(`variante pleine largeur incohérente : ${item.id}`);
  }
  const selectedIds = new Set(selected.map((item) => item.id));
  for (const id of Object.keys(manifest.media)) {
    if (!selectedIds.has(id)) errors.push(`média généré hors sélection : ${id}`);
  }
  for (const record of audit.files) {
    if (!selectedIds.has(record.id)) errors.push(`fichier du registre hors sélection : ${record.src}`);
  }

  // No versioned public file names a private folder or a masked copy.
  const scanned = [
    ...walk(path.join(root, "app")),
    ...walk(publicDir),
    ...walk(path.join(root, "scripts/media")).filter((file) => file.endsWith(".json")),
  ].filter((file) => TEXT_EXTENSIONS.has(path.extname(file).toLowerCase()));
  for (const file of scanned) {
    const text = fs.readFileSync(file, "utf8");
    for (const marker of PRIVATE_MARKERS) {
      if (text.includes(marker)) errors.push(`mention privée « ${marker} » dans ${path.relative(root, file)}`);
    }
  }
  return errors;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const errors = verifyProjectMedia();
  if (errors.length) {
    console.error(`Vérification échouée (${errors.length}) :\n- ${errors.join("\n- ")}`);
    process.exit(1);
  }
  const audit = JSON.parse(fs.readFileSync(path.join(DEFAULT_ROOT, "scripts/media/media-audit.json"), "utf8"));
  console.log(`Vérification réussie : ${audit.files.length} fichiers WebP, empreintes, blocs RIFF, dimensions et sélection conformes.`);
}

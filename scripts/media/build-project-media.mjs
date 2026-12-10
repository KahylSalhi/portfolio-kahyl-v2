#!/usr/bin/env node
/**
 * Local media preparation for the project galleries (spec 002, contracts/media-pipeline.md).
 *
 * Runs only on the owner's machine. Reads the private validation export, the verified
 * masked copies and the legacy captures (read-only), and writes metadata-free WebP files,
 * app/data/generated/project-media.json and scripts/media/media-audit.json.
 * Nothing is written unless every guard passes. Never called by dev, build, test or Vercel.
 *
 * Usage: npm run media:build -- --export <path> [--masked-dir <dir>] [--masks <file>] [--legacy-dir <dir>] [--selection <file>]
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { EXCLUDED_CAPTURES, isExcludedCapture } from "./excluded-captures.mjs";
import { forbiddenWebpChunks, listWebpChunks, sha256, vp8xDeclaresMetadata } from "./webp-inspect.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MANIFEST_FILE = path.join(ROOT, "app/data/generated/project-media.json");
const AUDIT_FILE = path.join(ROOT, "scripts/media/media-audit.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const OUTPUT_DIR = path.join(PUBLIC_DIR, "assets/images/projects");

const KNOWN_SLUGS = [
  "password-checker",
  "cisco-rip",
  "system-network-diagnostic",
  "network-monitor",
  "linux-diagnostic",
  "vigilflow",
  "bash-user-manager",
];
const EXPORT_FIELDS = [
  "fichier", "projet", "categorie", "fichier_a_publier", "provenance",
  "role", "verification", "decision", "note", "date_decision",
].sort();
const MASKED_CATEGORY = "Masquage nécessaire";
const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FULL_MAX_WIDTH = 1600;
const MEDIUM_WIDTH = 960;
const MEDIUM_THRESHOLD = 1200;
const LOSSY_GAIN = 0.25;
const MASK_TOLERANCE = 6;
const MASK_INSET = 2;

class GuardError extends Error {
  constructor(code, message) {
    super(`${code} ${message}`);
    this.code = code;
  }
}

function parseArgs(argv) {
  const args = {
    maskedDir: path.join(ROOT, "docs/galerie-validation/copies-masquees"),
    masks: path.join(ROOT, "docs/galerie-validation/outils/masques.json"),
    legacyDir: path.join(ROOT, "ancien-portfolio/images"),
    selection: path.join(ROOT, "app/data/project-galleries.json"),
  };
  const names = { "--export": "export", "--masked-dir": "maskedDir", "--masks": "masks", "--legacy-dir": "legacyDir", "--selection": "selection" };
  for (let i = 0; i < argv.length; i += 2) {
    const key = names[argv[i]];
    if (!key || argv[i + 1] === undefined) return null;
    args[key] = path.resolve(argv[i + 1]);
  }
  return args.export ? args : null;
}

function readJson(file, code, label) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    throw new GuardError(code, `${label} illisible ou invalide`);
  }
}

function isInside(child, parent) {
  const rel = path.relative(parent, child);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

/** E01: export shape. */
function loadExport(file) {
  const data = readJson(file, "E01", "export de validation");
  if (!data || typeof data.exporte_le !== "string" || !Array.isArray(data.images)) {
    throw new GuardError("E01", "export sans exporte_le ou images");
  }
  const byFile = new Map();
  for (const entry of data.images) {
    const keys = Object.keys(entry ?? {}).sort();
    if (keys.join() !== EXPORT_FIELDS.join() || Object.values(entry).some((v) => typeof v !== "string")) {
      throw new GuardError("E01", `entrée d'export mal formée (${entry?.fichier ?? "sans nom"})`);
    }
    if (byFile.has(entry.fichier)) throw new GuardError("E01", `capture en double dans l'export : ${entry.fichier}`);
    byFile.set(entry.fichier, entry);
  }
  return { date: data.exporte_le, byFile };
}

/** E02, E03, E05, E08 (ids), E09: selection against the export. */
function validateSelection(selection, exported) {
  if (selection?.version !== 1 || !Array.isArray(selection.projects)) {
    throw new GuardError("E09", "sélection mal formée");
  }
  const ids = new Set();
  const sources = new Set();
  const items = [];
  for (const project of selection.projects) {
    if (!KNOWN_SLUGS.includes(project.slug)) throw new GuardError("E09", `projet inconnu : ${project.slug}`);
    if (!project.items.some((item) => item.id === project.previewId)) {
      throw new GuardError("E09", `aperçu ${project.previewId} absent de ${project.slug}`);
    }
    for (const item of project.items) {
      if (!ID_PATTERN.test(item.id)) throw new GuardError("E08", `identifiant invalide : ${item.id}`);
      if (ids.has(item.id)) throw new GuardError("E08", `identifiant en double : ${item.id}`);
      if (sources.has(item.source)) throw new GuardError("E08", `capture sélectionnée deux fois : ${item.source}`);
      ids.add(item.id);
      sources.add(item.source);
      if (isExcludedCapture(item.source) || isExcludedCapture(item.id)) {
        throw new GuardError("E03", `capture exclue : ${item.source}`);
      }
      const entry = exported.byFile.get(item.source);
      if (!entry) throw new GuardError("E02", `capture absente de l'export : ${item.source}`);
      if (entry.decision !== "valide") throw new GuardError("E02", `capture non validée (${entry.decision}) : ${item.source}`);
      if (item.masked !== (entry.categorie === MASKED_CATEGORY)) {
        throw new GuardError("E05", `indicateur de masquage incohérent : ${item.source}`);
      }
      items.push({ ...item, slug: project.slug, entry });
    }
  }
  return items;
}

/** E04: resolve every source; masked captures only from verified masked copies. */
function resolveSources(items, args) {
  const verification = readJson(path.join(args.maskedDir, "verification.json"), "E04", "rapport de vérification des copies masquées");
  const masks = readJson(args.masks, "E04", "définitions de masques");
  const results = new Map((verification.resultats ?? []).map((r) => [r.file, r]));
  const legacyDir = path.resolve(args.legacyDir);

  return items.map((item) => {
    if (item.masked) {
      const expected = `copies-masquees/${item.source.replace(/\.[a-z]+$/i, "")}-masque.png`;
      if (item.entry.fichier_a_publier !== expected) throw new GuardError("E04", `copie masquée inattendue pour ${item.source}`);
      const result = results.get(item.source);
      if (!result || result.ok !== true || result.copie !== path.basename(expected) || result.changedOutside !== 0 || result.badMask !== 0) {
        throw new GuardError("E04", `copie masquée non vérifiée : ${item.source}`);
      }
      const mask = masks[item.source];
      if (!mask || !Array.isArray(mask.rects) || mask.rects.length === 0 || !/^#[0-9a-f]{6}$/i.test(mask.fill)) {
        throw new GuardError("E04", `définition de masque absente : ${item.source}`);
      }
      const file = path.resolve(args.maskedDir, path.basename(expected));
      if (isInside(file, legacyDir)) throw new GuardError("E04", `original sensible refusé : ${item.source}`);
      if (!fs.existsSync(file)) throw new GuardError("E04", `copie masquée introuvable : ${item.source}`);
      return { ...item, file, mask, expectedSize: [result.W, result.H] };
    }
    if (item.entry.fichier_a_publier !== `ancien-portfolio/images/${item.source}`) {
      throw new GuardError("E02", `chemin de publication inattendu pour ${item.source}`);
    }
    const file = path.resolve(legacyDir, item.source);
    if (!fs.existsSync(file)) throw new GuardError("E02", `capture introuvable : ${item.source}`);
    return { ...item, file, mask: null };
  });
}

function hexToRgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

/** E06: every (scaled, inset) mask rectangle is a uniform area of the fill color. */
function masksUniform(raw, info, mask, scale) {
  const fill = hexToRgb(mask.fill);
  for (const [x, y, w, h] of mask.rects) {
    const x0 = Math.ceil(x * scale) + MASK_INSET;
    const y0 = Math.ceil(y * scale) + MASK_INSET;
    const x1 = Math.floor((x + w) * scale) - MASK_INSET;
    const y1 = Math.floor((y + h) * scale) - MASK_INSET;
    if (x1 <= x0 || y1 <= y0) return false;
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        const o = (yy * info.width + xx) * info.channels;
        for (let c = 0; c < 3; c++) {
          if (Math.abs(raw[o + c] - fill[c]) > MASK_TOLERANCE) return false;
        }
      }
    }
  }
  return true;
}

async function loadSource(item) {
  const meta = await sharp(item.file).metadata();
  const stats = await sharp(item.file).stats();
  if (item.expectedSize && (meta.width !== item.expectedSize[0] || meta.height !== item.expectedSize[1])) {
    throw new GuardError("E04", `dimensions de la copie masquée inattendues : ${item.source}`);
  }
  const pipeline = () => {
    const base = sharp(item.file).toColorspace("srgb");
    return stats.isOpaque ? base.removeAlpha() : base;
  };
  const { data, info } = await pipeline().raw().toBuffer({ resolveWithObject: true });
  if (item.mask && !masksUniform(data, info, item.mask, 1)) {
    throw new GuardError("E06", `zone masquée non uniforme dans la copie : ${item.source}`);
  }
  return { meta, pipeline, pixelHash: sha256(Buffer.concat([Buffer.from(`${info.width}x${info.height}x${info.channels}`), data])) };
}

async function encodeVariant(item, source, width) {
  if (width > source.meta.width) throw new GuardError("E10", `agrandissement refusé : ${item.source}`);
  const resized = () => {
    const p = source.pipeline();
    return width < source.meta.width ? p.resize({ width, kernel: "lanczos3" }) : p;
  };
  // Masked captures are always lossless, so that mask areas stay exactly the fill color.
  const lossless = await resized().webp({ lossless: true, effort: 6 }).toBuffer();
  const lossy = item.mask
    ? null
    : await resized().webp({ quality: 86, effort: 6, smartSubsample: true }).toBuffer();
  const useLossy = lossy !== null && lossy.length <= lossless.length * (1 - LOSSY_GAIN);
  const buffer = useLossy ? lossy : lossless;

  const forbidden = forbiddenWebpChunks(buffer);
  const outMeta = await sharp(buffer).metadata();
  if (forbidden.length || vp8xDeclaresMetadata(buffer) || outMeta.exif || outMeta.icc || outMeta.xmp || outMeta.iptc) {
    throw new GuardError("E07", `métadonnées présentes dans ${item.id}-${width}.webp`);
  }
  if (outMeta.width > source.meta.width) throw new GuardError("E10", `agrandissement détecté : ${item.source}`);

  let uniform = null;
  if (item.mask) {
    const { data, info } = await sharp(buffer).raw().toBuffer({ resolveWithObject: true });
    uniform = masksUniform(data, info, item.mask, outMeta.width / source.meta.width);
    if (!uniform) throw new GuardError("E06", `zone masquée non uniforme après encodage : ${item.id}-${width}.webp`);
  }
  return {
    buffer,
    width: outMeta.width,
    height: outMeta.height,
    mode: useLossy ? "lossy" : "lossless",
    riffChunks: listWebpChunks(buffer),
    masksUniform: uniform,
  };
}

function writeJsonAtomic(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`);
  fs.renameSync(tmp, file);
}

function moveDir(from, to) {
  try {
    fs.renameSync(from, to);
  } catch (error) {
    if (error.code !== "EXDEV") throw error;
    fs.cpSync(from, to, { recursive: true });
    fs.rmSync(from, { recursive: true, force: true });
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args) {
    console.error("Usage : npm run media:build -- --export <chemin> [--masked-dir <dossier>] [--masks <fichier>] [--legacy-dir <dossier>] [--selection <fichier>]");
    process.exit(2);
  }

  const exported = loadExport(args.export);
  const selection = readJson(args.selection, "E09", "sélection publique");
  const items = resolveSources(validateSelection(selection, exported), args);

  // Load every source first so that duplicates are refused before any encoding (E08).
  const sources = new Map();
  const seenPixels = new Map();
  for (const item of items) {
    const source = await loadSource(item);
    const other = seenPixels.get(source.pixelHash);
    if (other) throw new GuardError("E08", `captures identiques au pixel près : ${other} et ${item.source}`);
    seenPixels.set(source.pixelHash, item.source);
    sources.set(item.id, source);
  }

  const staging = fs.mkdtempSync(path.join(os.tmpdir(), "project-media-"));
  const manifest = { version: 1, generatedAt: new Date().toISOString(), media: {} };
  const auditFiles = [];
  let totalBytes = 0;
  try {
    for (const item of items) {
      const source = sources.get(item.id);
      // Full variant first; a 960 px variant is kept only when it saves at least 25 %.
      const encoded = [await encodeVariant(item, source, Math.min(source.meta.width, FULL_MAX_WIDTH))];
      if (source.meta.width > MEDIUM_THRESHOLD) {
        const medium = await encodeVariant(item, source, MEDIUM_WIDTH);
        if (medium.buffer.length <= encoded[0].buffer.length * (1 - LOSSY_GAIN)) encoded.unshift(medium);
      }
      const variants = [];
      for (const out of encoded) {
        const name = `${item.id}-${out.width}.webp`;
        const src = `/assets/images/projects/${item.slug}/${name}`;
        fs.mkdirSync(path.join(staging, item.slug), { recursive: true });
        fs.writeFileSync(path.join(staging, item.slug, name), out.buffer);
        variants.push({ width: out.width, height: out.height, src, bytes: out.buffer.length, mode: out.mode });
        auditFiles.push({
          id: item.id,
          source: item.source,
          masked: item.masked,
          src,
          width: out.width,
          height: out.height,
          bytes: out.buffer.length,
          mode: out.mode,
          sha256: sha256(out.buffer),
          riffChunks: out.riffChunks,
          checks: { metadataFree: true, masksUniform: out.masksUniform, noUpscale: true },
        });
        totalBytes += out.buffer.length;
      }
      const full = variants[variants.length - 1];
      manifest.media[item.id] = { width: full.width, height: full.height, variants };
      console.log(`  ${item.masked ? "◼" : "·"} ${item.slug}/${item.id} ${variants.map((v) => `${v.width}px ${v.mode} ${(v.bytes / 1024).toFixed(1)} Ko`).join(" | ")}`);
    }

    const sourceBytes = items.reduce((sum, item) => sum + fs.statSync(item.file).size, 0);
    const audit = {
      version: 1,
      generatedAt: manifest.generatedAt,
      exportDate: exported.date,
      excluded: [...new Set([
        ...EXCLUDED_CAPTURES,
        ...[...exported.byFile.values()]
          .filter((entry) => !items.some((item) => item.source === entry.fichier))
          .map((entry) => entry.fichier),
      ])].sort(),
      totals: { captures: items.length, files: auditFiles.length, sourceBytes, publishedBytes: totalBytes },
      files: auditFiles,
    };

    // Swap the seven project folders in; legacy PNGs at the root of OUTPUT_DIR are untouched.
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    const stamp = Date.now();
    for (const slug of KNOWN_SLUGS) {
      const target = path.join(OUTPUT_DIR, slug);
      const fresh = path.join(staging, slug);
      const old = `${target}.old-${stamp}`;
      if (fs.existsSync(target)) fs.renameSync(target, old);
      if (fs.existsSync(fresh)) moveDir(fresh, target);
      if (fs.existsSync(old)) fs.rmSync(old, { recursive: true, force: true });
    }
    writeJsonAtomic(MANIFEST_FILE, manifest);
    writeJsonAtomic(AUDIT_FILE, audit);

    console.log(
      `\n${items.length} captures, ${auditFiles.length} fichiers WebP, ` +
        `${items.filter((i) => i.masked).length} issues de copies masquées. ` +
        `${(sourceBytes / 1048576).toFixed(2)} Mo → ${(totalBytes / 1048576).toFixed(2)} Mo ` +
        `(variantes pleine largeur et 960 px comprises).`,
    );
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

main().catch((error) => {
  if (error instanceof GuardError) {
    console.error(`Refusé — ${error.message}. Aucun fichier écrit.`);
    process.exit(1);
  }
  console.error(error);
  process.exit(1);
});

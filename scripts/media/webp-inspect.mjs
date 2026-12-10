import { createHash } from "node:crypto";

/** RIFF chunks a published WebP may contain: image data only, no EXIF, XMP or ICC. */
export const ALLOWED_WEBP_CHUNKS = Object.freeze(["VP8 ", "VP8L", "VP8X", "ALPH"]);

/**
 * Lists the chunk FourCCs of a WebP file.
 * Throws if the buffer is not a well-formed RIFF/WEBP container.
 */
export function listWebpChunks(buffer) {
  if (buffer.length < 12) throw new Error("fichier trop court pour un WebP");
  if (buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("en-tête RIFF/WEBP absent");
  }
  const declared = buffer.readUInt32LE(4) + 8;
  if (declared !== buffer.length) throw new Error("taille RIFF incohérente");
  const chunks = [];
  let offset = 12;
  while (offset < buffer.length) {
    if (offset + 8 > buffer.length) throw new Error("bloc RIFF tronqué");
    const fourcc = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const next = offset + 8 + size + (size % 2);
    if (next > buffer.length) throw new Error(`bloc ${fourcc} tronqué`);
    chunks.push(fourcc);
    offset = next;
  }
  return chunks;
}

/** Returns the chunks outside the allowed list (empty array when the file is clean). */
export function forbiddenWebpChunks(buffer) {
  return listWebpChunks(buffer).filter((chunk) => !ALLOWED_WEBP_CHUNKS.includes(chunk));
}

/** VP8X flags: bit 5 ICC, bit 3 EXIF, bit 2 XMP. Returns true if any metadata flag is set. */
export function vp8xDeclaresMetadata(buffer) {
  const chunks = listWebpChunks(buffer);
  if (!chunks.includes("VP8X")) return false;
  const flags = buffer.readUInt8(12 + 8);
  return (flags & 0b0010_1100) !== 0;
}

export function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

/** Reads the canvas size from the first image chunk, without decoding. */
export function webpDimensions(buffer) {
  const fourcc = listWebpChunks(buffer)[0];
  const data = 20; // first chunk payload
  if (fourcc === "VP8X") {
    return { width: buffer.readUIntLE(data + 4, 3) + 1, height: buffer.readUIntLE(data + 7, 3) + 1 };
  }
  if (fourcc === "VP8L") {
    const bits = buffer.readUInt32LE(data + 1);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (fourcc === "VP8 ") {
    return { width: buffer.readUInt16LE(data + 6) & 0x3fff, height: buffer.readUInt16LE(data + 8) & 0x3fff };
  }
  throw new Error(`bloc image inattendu : ${fourcc}`);
}

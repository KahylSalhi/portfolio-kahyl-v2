export declare const ALLOWED_WEBP_CHUNKS: readonly string[];
export declare function listWebpChunks(buffer: Buffer): string[];
export declare function forbiddenWebpChunks(buffer: Buffer): string[];
export declare function vp8xDeclaresMetadata(buffer: Buffer): boolean;
export declare function webpDimensions(buffer: Buffer): { width: number; height: number };
export declare function sha256(buffer: Buffer): string;

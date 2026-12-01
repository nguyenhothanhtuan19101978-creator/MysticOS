import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";

function hash(bytes: Uint8Array): string {
    return "sha256:" + createHash("sha256").update(bytes).digest("hex");
}

function verifyManifest(manifest: unknown, assetBytes: Record<string, Uint8Array>) {
    if (!manifest || typeof manifest !== "object") throw new Error("Manifest required.");
    const value = manifest as { schemaVersion?: unknown; algorithm?: unknown; sourceRevision?: unknown; assets?: unknown };
    if (value.schemaVersion !== 1 || value.algorithm !== "sha256" ||
        typeof value.sourceRevision !== "string" || !value.sourceRevision.trim() ||
        value.sourceRevision === "unresolved" || !Array.isArray(value.assets) || value.assets.length === 0) {
        throw new Error("Invalid manifest.");
    }
    const seen = new Set<string>();
    for (const raw of value.assets) {
        const entry = raw as { file?: unknown; hash?: unknown; bytes?: unknown };
        if (typeof entry.file !== "string" || !/^assets\/[^/]+\.(?:js|css)$/.test(entry.file) ||
            typeof entry.hash !== "string" || !/^sha256:[a-f0-9]{64}$/.test(entry.hash) ||
            !Number.isSafeInteger(entry.bytes) || (entry.bytes as number) < 0) throw new Error("Invalid entry.");
        if (seen.has(entry.file)) throw new Error("Duplicate asset.");
        seen.add(entry.file);
        const bytes = assetBytes[entry.file];
        if (!bytes) throw new Error("Missing asset.");
        if (bytes.byteLength !== entry.bytes || hash(bytes) !== entry.hash) throw new Error("Integrity mismatch.");
    }
    const emitted = Object.keys(assetBytes).filter(file => /^assets\/[^/]+\.(?:js|css)$/.test(file));
    if (emitted.length !== seen.size || emitted.some(file => !seen.has(file))) throw new Error("Incomplete coverage.");
}

describe("build artifact integrity manifest", () => {
    const bytes = new TextEncoder().encode("fixture asset");
    const manifest = {
        schemaVersion: 1,
        algorithm: "sha256",
        sourceRevision: "fixture-revision",
        assets: [{ file: "assets/app.js", hash: hash(bytes), bytes: bytes.byteLength }]
    };
    it("accepts matching complete assets", () => {
        expect(() => verifyManifest(manifest, { "assets/app.js": bytes })).not.toThrow();
    });
    it("rejects changed asset bytes", () => {
        expect(() => verifyManifest(manifest, { "assets/app.js": new TextEncoder().encode("changed") })).toThrow(/integrity/i);
    });
    it("rejects missing assets", () => {
        expect(() => verifyManifest(manifest, {})).toThrow(/missing/i);
    });
    it("rejects unlisted emitted assets", () => {
        expect(() => verifyManifest(manifest, {
            "assets/app.js": bytes,
            "assets/extra.css": new TextEncoder().encode("extra")
        })).toThrow(/coverage/i);
    });
    it("rejects duplicate entries", () => {
        expect(() => verifyManifest({ ...manifest, assets: [...manifest.assets, ...manifest.assets] }, {
            "assets/app.js": bytes
        })).toThrow(/duplicate/i);
    });
});

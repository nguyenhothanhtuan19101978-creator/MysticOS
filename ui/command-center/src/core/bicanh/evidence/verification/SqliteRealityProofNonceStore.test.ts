import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SqliteRealityProofNonceStore } from "./SqliteRealityProofNonceStore.js";

describe("SqliteRealityProofNonceStore", () => {
  it("persists challenges across store instances and allows only one consume", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-reality-nonce-"));
    const databasePath = join(directory, "nonces.sqlite");
    const first = new SqliteRealityProofNonceStore(databasePath);
    const second = new SqliteRealityProofNonceStore(databasePath);
    try {
      await first.issue("nonce-persisted", 10_000);
      expect(await second.consume("nonce-persisted", 1_000)).toBe(true);
      expect(await first.consume("nonce-persisted", 1_001)).toBe(false);
    } finally {
      first.close();
      second.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("allows exactly one winner when two store instances consume the same nonce", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-reality-nonce-race-"),
    );
    const databasePath = join(directory, "nonces.sqlite");
    const first = new SqliteRealityProofNonceStore(databasePath);
    const second = new SqliteRealityProofNonceStore(databasePath);

    try {
      await first.issue("nonce-concurrent", 10_000);

      const results = await Promise.all([
        first.consume("nonce-concurrent", 1_000),
        second.consume("nonce-concurrent", 1_000),
      ]);

      expect(results.filter(Boolean)).toHaveLength(1);
      expect(results.filter((result) => !result)).toHaveLength(1);
    } finally {
      first.close();
      second.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("rejects expired challenges and prunes expired rows", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-reality-nonce-"));
    const databasePath = join(directory, "nonces.sqlite");
    const store = new SqliteRealityProofNonceStore(databasePath);
    try {
      await store.issue("nonce-expired", 1_000);
      expect(await store.consume("nonce-expired", 1_000)).toBe(false);
      expect(await store.pruneExpired(1_000)).toBe(1);
    } finally {
      store.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
});

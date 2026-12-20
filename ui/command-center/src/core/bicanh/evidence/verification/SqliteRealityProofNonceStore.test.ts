import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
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

describe("SqliteRealityProofNonceStore failure recovery", () => {
  it("rejects old challenges after a missing database is recreated", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-nonce-missing-"));
    const databasePath = join(directory, "nonces.sqlite");
    const first = new SqliteRealityProofNonceStore(databasePath);
    try {
      await first.issue("nonce-before-database-loss", 10_000);
    } finally {
      first.close();
    }

    try {
      rmSync(databasePath, { force: true });
      const recovered = new SqliteRealityProofNonceStore(databasePath);
      try {
        expect(
          await recovered.consume("nonce-before-database-loss", 1_000),
        ).toBe(false);
        await recovered.issue("nonce-after-database-loss", 10_000);
        expect(
          await recovered.consume("nonce-after-database-loss", 1_000),
        ).toBe(true);
      } finally {
        recovered.close();
      }
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("fails initialization when the database file is corrupt", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-nonce-corrupt-"));
    const databasePath = join(directory, "nonces.sqlite");
    const storeModuleUrl = pathToFileURL(
      resolve(
        process.cwd(),
        "src/core/bicanh/evidence/verification/SqliteRealityProofNonceStore.ts",
      ),
    ).href;

    try {
      writeFileSync(databasePath, "not a SQLite database");
      const result = spawnSync(
        process.execPath,
        [
          "--import",
          "tsx",
          "--input-type=module",
          "-e",
          `
            import { SqliteRealityProofNonceStore } from ${JSON.stringify(storeModuleUrl)};
            try {
              new SqliteRealityProofNonceStore(${JSON.stringify(databasePath)});
              process.exitCode = 1;
            } catch {}
          `,
        ],
        { cwd: process.cwd(), encoding: "utf8" },
      );

      expect(result.error).toBeUndefined();
      expect(result.status).toBe(0);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("fails initialization when the database parent path is not a directory", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-nonce-denied-"));
    const parentPath = join(directory, "database-parent");
    try {
      writeFileSync(parentPath, "blocking file");
      expect(
        () =>
          new SqliteRealityProofNonceStore(join(parentPath, "nonces.sqlite")),
      ).toThrow();
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
describe("SqliteRealityProofNonceStore runtime failure", () => {
  it("rejects issue when SQLite storage fails after initialization", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-nonce-issue-failure-"),
    );
    const databasePath = join(directory, "nonces.sqlite");
    const store = new SqliteRealityProofNonceStore(databasePath);

    try {
      const administrator = new DatabaseSync(databasePath);
      try {
        administrator.exec("DROP TABLE reality_proof_challenges");
      } finally {
        administrator.close();
      }

      await expect(
        store.issue("nonce-runtime-issue-failure", 10_000),
      ).rejects.toThrow("Reality Proof challenge could not be persisted");
    } finally {
      store.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("rejects consume when SQLite storage fails after initialization", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-nonce-consume-failure-"),
    );
    const databasePath = join(directory, "nonces.sqlite");
    const store = new SqliteRealityProofNonceStore(databasePath);

    try {
      await store.issue("nonce-runtime-consume-failure", 10_000);

      const administrator = new DatabaseSync(databasePath);
      try {
        administrator.exec("DROP TABLE reality_proof_challenges");
      } finally {
        administrator.close();
      }

      await expect(
        store.consume("nonce-runtime-consume-failure", 1_000),
      ).rejects.toThrow();
    } finally {
      store.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
  it("rejects pruneExpired when SQLite storage fails after initialization", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-nonce-prune-failure-"),
    );
    const databasePath = join(directory, "nonces.sqlite");
    const store = new SqliteRealityProofNonceStore(databasePath);

    try {
      const administrator = new DatabaseSync(databasePath);
      try {
        administrator.exec("DROP TABLE reality_proof_challenges");
      } finally {
        administrator.close();
      }

      await expect(store.pruneExpired(1_000)).rejects.toThrow();
    } finally {
      store.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
describe("SqliteRealityProofNonceStore process restart", () => {
  it("persists issued and consumed nonce state across verifier process restarts", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-reality-restart-"));
    const databasePath = join(directory, "nonces.sqlite");
    const storeModuleUrl = pathToFileURL(
      resolve(
        process.cwd(),
        "src/core/bicanh/evidence/verification/SqliteRealityProofNonceStore.ts",
      ),
    ).href;

    const runStoreProcess = (script: string) => {
      const result = spawnSync(
        process.execPath,
        ["--import", "tsx", "--input-type=module", "-e", script],
        { cwd: process.cwd(), encoding: "utf8" },
      );

      if (result.error || result.status !== 0) {
        throw new Error(
          `Child process failed (${result.status}): ${result.error?.message ?? ""}
${result.stdout}
${result.stderr}`,
        );
      }
    };

    try {
      runStoreProcess(`
        import { SqliteRealityProofNonceStore } from ${JSON.stringify(storeModuleUrl)};
        const store = new SqliteRealityProofNonceStore(${JSON.stringify(databasePath)});
        try {
          await store.issue("nonce-restart-valid", 10000);
          await store.issue("nonce-restart-expired", 1000);
        } finally {
          store.close();
        }
      `);

      runStoreProcess(`
        import { SqliteRealityProofNonceStore } from ${JSON.stringify(storeModuleUrl)};
        const store = new SqliteRealityProofNonceStore(${JSON.stringify(databasePath)});
        try {
          const results = [
            await store.consume("nonce-restart-valid", 1000),
            await store.consume("nonce-restart-valid", 1001),
            await store.consume("nonce-restart-expired", 1000),
          ];
          if (JSON.stringify(results) !== "[true,false,false]") {
            throw new Error("Unexpected consume results: " + JSON.stringify(results));
          }
        } finally {
          store.close();
        }
      `);

      runStoreProcess(`
        import { SqliteRealityProofNonceStore } from ${JSON.stringify(storeModuleUrl)};
        const store = new SqliteRealityProofNonceStore(${JSON.stringify(databasePath)});
        try {
          if (await store.consume("nonce-restart-valid", 1002) !== false) {
            throw new Error("Consumed nonce was accepted after process restart");
          }
        } finally {
          store.close();
        }
      `);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});

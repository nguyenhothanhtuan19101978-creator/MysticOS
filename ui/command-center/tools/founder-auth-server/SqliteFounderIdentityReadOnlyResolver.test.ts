import { DatabaseSync } from "node:sqlite";
import { chmodSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SqliteFounderIdentityRegistry } from "./SqliteFounderIdentityRegistry.js";
import { SqliteFounderIdentityReadOnlyResolver } from "./SqliteFounderIdentityReadOnlyResolver.js";

describe("SqliteFounderIdentityReadOnlyResolver", () => {
  const directories: string[] = [];
  const writers: SqliteFounderIdentityRegistry[] = [];
  const readers: SqliteFounderIdentityReadOnlyResolver[] = [];

  afterEach(() => {
    readers.splice(0).forEach((reader) => reader.close());
    writers.splice(0).forEach((writer) => writer.close());
    directories
      .splice(0)
      .forEach((directory) =>
        rmSync(directory, { recursive: true, force: true }),
      );
  });

  function createRegistry() {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-readonly-"));
    directories.push(directory);
    const path = join(directory, "identity-registry.sqlite");
    const writer = new SqliteFounderIdentityRegistry(path);
    writers.push(writer);
    writer.provisionFounder({
      identityId: "FOUNDER-READONLY-001",
      operatorId: "readonly-resolver-test",
      reason: "Approved by the resolver test fixture",
      confirmation: "PROVISION FOUNDER FOUNDER-READONLY-001",
      now: 1_800_000_000_000,
    });
    return { path, writer };
  }

  it("opens an initialized database with live WAL sidecars and rejects writes", async () => {
    const { path } = createRegistry();
    expect(existsSync(`${path}-wal`)).toBe(true);
    expect(existsSync(`${path}-shm`)).toBe(true);
    const reader = new SqliteFounderIdentityReadOnlyResolver(path);
    readers.push(reader);

    await expect(reader.resolve("FOUNDER-READONLY-001")).resolves.toEqual({
      id: "FOUNDER-READONLY-001",
      type: "FOUNDER",
      verified: true,
      active: true,
    });
    await expect(reader.resolve("UNKNOWN-FOUNDER")).resolves.toBeNull();

    const readOnlyConnection = new DatabaseSync(path, { readOnly: true });
    expect(() =>
      readOnlyConnection.exec(
        "UPDATE founder_identity_registry SET status = 'REVOKED'",
      ),
    ).toThrow();
    readOnlyConnection.close();

    const missing = join(directories[0], "missing.sqlite");
    expect(() => new SqliteFounderIdentityReadOnlyResolver(missing)).toThrow();
  });

  it("observes a committed revocation while remaining open and fails closed on audit tampering", async () => {
    const { path, writer } = createRegistry();
    const reader = new SqliteFounderIdentityReadOnlyResolver(path);
    readers.push(reader);

    await expect(reader.resolve("FOUNDER-READONLY-001")).resolves.toMatchObject(
      {
        active: true,
        verified: true,
      },
    );
    expect(
      writer.revokeFounder({
        identityId: "FOUNDER-READONLY-001",
        operatorId: "readonly-resolver-test",
        reason: "Revoked during the read-only resolver integration test",
        now: 1_800_000_001_000,
      }),
    ).toBe(true);
    await expect(reader.resolve("FOUNDER-READONLY-001")).resolves.toBeNull();

    const tamper = new DatabaseSync(path);
    tamper.exec("DROP TRIGGER founder_identity_audit_no_update");
    tamper
      .prepare(
        "UPDATE founder_identity_audit SET reason = ? WHERE event_type = ?",
      )
      .run("tampered while resolver remains open", "IDENTITY_REVOKED");
    tamper.close();
    await expect(reader.resolve("FOUNDER-READONLY-001")).resolves.toBeNull();
  });

  it("rejects an uninitialized or unsupported schema without creating it", () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-founder-readonly-schema-"),
    );
    directories.push(directory);
    const path = join(directory, "uninitialized.sqlite");
    const database = new DatabaseSync(path);
    database.close();
    if (process.platform !== "win32") chmodSync(path, 0o600);
    expect(() => new SqliteFounderIdentityReadOnlyResolver(path)).toThrow();

    const futurePath = join(directory, "future.sqlite");
    const future = new DatabaseSync(futurePath);
    future.exec("PRAGMA user_version = 99");
    future.close();
    if (process.platform !== "win32") chmodSync(futurePath, 0o600);
    expect(
      () => new SqliteFounderIdentityReadOnlyResolver(futurePath),
    ).toThrow();
  });
});

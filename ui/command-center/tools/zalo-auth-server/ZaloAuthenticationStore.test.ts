import { mkdtempSync, rmSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SqliteZaloAuthenticationStore } from "./ZaloAuthenticationStore.js";

describe("SqliteZaloAuthenticationStore", () => {
  const stores: SqliteZaloAuthenticationStore[] = [];
  const directories: string[] = [];
  afterEach(() => {
    stores.splice(0).forEach(store => store.close());
    directories.splice(0).forEach(directory => rmSync(directory, { recursive: true, force: true }));
  });

  function createPair() {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-store-"));
    directories.push(directory);
    const path = join(directory, "auth.sqlite");
    const first = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    const second = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    stores.push(first, second);
    return { first, second };
  }

  it("persists pending OAuth state and atomically consumes it once across instances", () => {
    const { first, second } = createPair();
    first.addPending("state-1", {
      verifier: "pkce-verifier",
      challenge: "pkce-challenge",
      createdAt: 1_000,
    }, 601_000);

    expect(second.countPending(2_000)).toBe(1);
    const results = [
      first.consumePending("state-1", 2_000),
      second.consumePending("state-1", 2_000),
    ];
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(results.filter(value => value === null)).toHaveLength(1);
    expect(first.countPending(2_000)).toBe(0);
  });

  it("restores pending state and sessions after closing and reopening the database", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-restart-"));
    directories.push(directory);
    const path = join(directory, "auth.sqlite");
    const first = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    first.addPending("restart-state", {
      verifier: "persisted-verifier",
      challenge: "persisted-challenge",
      createdAt: 1_000,
    }, 601_000);
    first.createSession("restart-digest", {
      id: "user-456",
      name: "Restart User",
      pictureUrl: null,
      isSensitive: null,
    }, 50_000);
    first.close();

    const reopened = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    stores.push(reopened);
    expect(reopened.consumePending("restart-state", 2_000)).toEqual({
      verifier: "persisted-verifier",
      challenge: "persisted-challenge",
      createdAt: 1_000,
    });
    expect(reopened.getSession("restart-digest", 10_000)).toEqual({
      id: "user-456",
      name: "Restart User",
      pictureUrl: null,
      isSensitive: null,
    });
  });

  it("initializes the current schema over an existing unversioned database", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-migrate-"));
    directories.push(directory);
    const path = join(directory, "auth.sqlite");
    const legacy = new DatabaseSync(path);
    legacy.exec(`
      CREATE TABLE zalo_pending_authorizations (
        state TEXT PRIMARY KEY,
        verifier_encrypted TEXT NOT NULL,
        challenge TEXT NOT NULL,
        created_at_ms INTEGER NOT NULL,
        expires_at_ms INTEGER NOT NULL
      );
      CREATE TABLE zalo_sessions (
        token_digest TEXT PRIMARY KEY,
        profile_json TEXT NOT NULL,
        expires_at_ms INTEGER NOT NULL
      );
    `);
    legacy.close();

    const migrated = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    stores.push(migrated);
    const check = new DatabaseSync(path);
    expect((check.prepare("PRAGMA user_version").get() as { user_version: number }).user_version)
      .toBe(1);
    check.close();
    expect(migrated.countPending(10_000)).toBe(0);
  });

  it("refuses to open a database created by a newer schema version", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-schema-"));
    directories.push(directory);
    const path = join(directory, "auth.sqlite");
    const database = new DatabaseSync(path);
    database.exec("PRAGMA user_version = 99");
    database.close();

    expect(() => new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7)))
      .toThrow(/newer than this application/);
  });

  it("fails closed when the verifier encryption key is incorrect", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-key-"));
    directories.push(directory);
    const path = join(directory, "auth.sqlite");
    const owner = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    const wrongKey = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 8));
    stores.push(owner, wrongKey);
    owner.addPending("encrypted-state", {
      verifier: "sensitive-pkce-verifier",
      challenge: "challenge",
      createdAt: 1_000,
    }, 601_000);

    expect(() => wrongKey.consumePending("encrypted-state", 2_000)).toThrow();
    expect(owner.consumePending("encrypted-state", 2_000)?.verifier)
      .toBe("sensitive-pkce-verifier");
  });

  it("persists sessions across instances and shares revocation", () => {
    const { first, second } = createPair();
    const profile = {
      id: "user-123",
      name: "Mystic User",
      pictureUrl: "https://example.com/avatar.png",
      isSensitive: false,
    };
    first.createSession("sha256-token-digest", profile, 50_000);
    expect(second.getSession("sha256-token-digest", 10_000)).toEqual(profile);
    second.deleteSession("sha256-token-digest");
    expect(first.getSession("sha256-token-digest", 10_001)).toBeNull();
  });

  it("rejects expired OAuth state and sessions and prunes expired rows", () => {
    const { first, second } = createPair();
    first.addPending("expired-state", {
      verifier: "verifier",
      challenge: "challenge",
      createdAt: 1_000,
    }, 2_000);
    first.createSession("expired-digest", {
      id: "user-123",
      name: "Mystic User",
      pictureUrl: null,
      isSensitive: false,
    }, 2_000);

    expect(second.consumePending("expired-state", 2_000)).toBeNull();
    expect(second.getSession("expired-digest", 2_000)).toBeNull();
    first.prune(2_000);
    expect(second.countPending(2_000)).toBe(0);
  });

  it("refuses an in-memory database path", () => {
    expect(() => new SqliteZaloAuthenticationStore(":memory:", Buffer.alloc(32, 7))).toThrow(/persistent/);
  });
});

import { mkdtempSync, rmSync } from "node:fs";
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

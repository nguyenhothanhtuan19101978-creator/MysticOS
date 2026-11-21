import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SqliteFounderAuthenticationSessionStore } from "./SqliteFounderAuthenticationSessionStore.js";
import type { StoredSession } from "./FounderAuthenticationSessionService.js";

const session = (sessionId: string, now: number): StoredSession => ({
  founderId: "FOUNDER-001",
  sessionId,
  credentialBinding: "a".repeat(64),
  authenticatedAt: now,
  lastActiveAt: now,
});

describe("SqliteFounderAuthenticationSessionStore", () => {
  it("shares sessions and revocation across independent store instances", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-sessions-"));
    const path = join(directory, "sessions.sqlite");
    const first = new SqliteFounderAuthenticationSessionStore(path);
    const second = new SqliteFounderAuthenticationSessionStore(path);
    try {
      const key = "b".repeat(64);
      expect(first.create(key, session("session-1", 1000), 1000, 10, 100, 500)).toBe(true);
      expect(second.get(key)).toEqual(session("session-1", 1000));
      expect(second.touch(key, "session-1", 1050)).toBe(true);
      expect(first.get(key)?.lastActiveAt).toBe(1050);
      expect(first.delete(key)).toBe(true);
      expect(second.get(key)).toBeNull();
      expect(second.count()).toBe(0);
    } finally {
      first.close();
      second.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("enforces the session capacity atomically across store instances", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-session-cap-"));
    const path = join(directory, "sessions.sqlite");
    const first = new SqliteFounderAuthenticationSessionStore(path);
    const second = new SqliteFounderAuthenticationSessionStore(path);
    try {
      expect(first.create("c".repeat(64), session("one", 1000), 1000, 1, 100, 500)).toBe(true);
      expect(second.create("d".repeat(64), session("two", 1000), 1000, 1, 100, 500)).toBe(false);
      expect(second.count()).toBe(1);
    } finally {
      first.close();
      second.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("prunes idle and absolute-lifetime expirations", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-session-expiry-"));
    const path = join(directory, "sessions.sqlite");
    const store = new SqliteFounderAuthenticationSessionStore(path);
    try {
      expect(store.create("e".repeat(64), session("idle", 1000), 1000, 10, 100, 500)).toBe(true);
      expect(store.create("f".repeat(64), session("absolute", 1000), 1000, 10, 500, 200)).toBe(true);
      store.prune(1200, 100, 500);
      expect(store.count()).toBe(0);
    } finally {
      store.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
});

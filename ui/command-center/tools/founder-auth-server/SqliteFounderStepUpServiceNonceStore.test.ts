import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it } from "vitest";
import { SqliteFounderStepUpServiceNonceStore } from "./SqliteFounderStepUpServiceNonceStore.js";

describe("SqliteFounderStepUpServiceNonceStore", () => {
  const directories: string[] = [];
  afterEach(() => {
    directories.splice(0).forEach((path) => {
      rmSync(path, { recursive: true, force: true });
    });
  });

  function createStore() {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-founder-service-nonce-"),
    );
    directories.push(directory);
    const path = join(directory, "service-nonces.sqlite");
    return {
      directory,
      path,
      store: new SqliteFounderStepUpServiceNonceStore(path),
    };
  }

  it("consumes a signed request nonce only once", () => {
    const { store } = createStore();
    const nonce = "a".repeat(64);
    expect(store.consumeOnce(nonce, 20_000, 10_000)).toBe(true);
    expect(store.consumeOnce(nonce, 20_000, 10_001)).toBe(false);
    store.close();
  });

  it("preserves consumed nonces after closing and reopening the database", () => {
    const { path, store } = createStore();
    const nonce = "b".repeat(64);
    expect(store.consumeOnce(nonce, 20_000, 10_000)).toBe(true);
    store.close();
    const reopened = new SqliteFounderStepUpServiceNonceStore(path);
    expect(reopened.consumeOnce(nonce, 20_000, 10_001)).toBe(false);
    reopened.close();
  });

  it("allows a nonce to be reused only after its replay window expires", () => {
    const { store } = createStore();
    const nonce = "c".repeat(64);
    expect(store.consumeOnce(nonce, 11_000, 10_000)).toBe(true);
    expect(store.consumeOnce(nonce, 30_000, 11_000)).toBe(true);
    store.close();
  });

  it("rejects malformed, expired, and unsafe timestamps", () => {
    const { store } = createStore();
    expect(store.consumeOnce("not-a-nonce", 20_000, 10_000)).toBe(false);
    expect(store.consumeOnce("d".repeat(64), 10_000, 10_000)).toBe(false);
    expect(store.consumeOnce("e".repeat(64), 20_000, Number.NaN)).toBe(false);
    store.close();
  });

  it("refuses a database schema newer than the application", () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-founder-service-nonce-future-"),
    );
    directories.push(directory);
    const path = join(directory, "future.sqlite");
    const database = new DatabaseSync(path);
    database.exec("PRAGMA user_version = 99");
    database.close();
    if (process.platform !== "win32") chmodSync(path, 0o600);
    expect(() => new SqliteFounderStepUpServiceNonceStore(path)).toThrow(
      /newer than this application/,
    );
  });
});

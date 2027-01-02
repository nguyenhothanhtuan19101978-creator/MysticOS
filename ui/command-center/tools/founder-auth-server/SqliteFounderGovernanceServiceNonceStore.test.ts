import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it } from "vitest";
import { SqliteFounderGovernanceServiceNonceStore } from "./SqliteFounderGovernanceServiceNonceStore.js";

describe("SqliteFounderGovernanceServiceNonceStore", () => {
  const directories: string[] = [];

  afterEach(() => {
    directories.splice(0).forEach((path) => {
      rmSync(path, { recursive: true, force: true });
    });
  });

  function createStore() {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-founder-governance-nonce-"),
    );
    directories.push(directory);
    const path = join(directory, "governance-nonces.sqlite");

    return {
      directory,
      path,
      store: new SqliteFounderGovernanceServiceNonceStore(path),
    };
  }

  it("consumes a governance nonce only once", () => {
    const { store } = createStore();
    const nonce = "a".repeat(64);

    expect(store.consumeOnce(nonce, 20_000, 10_000)).toBe(true);
    expect(store.consumeOnce(nonce, 20_000, 10_001)).toBe(false);

    store.close();
  });

  it("preserves consumed nonces after closing and reopening", () => {
    const { path, store } = createStore();
    const nonce = "b".repeat(64);

    expect(store.consumeOnce(nonce, 20_000, 10_000)).toBe(true);
    store.close();

    const reopened = new SqliteFounderGovernanceServiceNonceStore(path);
    expect(reopened.consumeOnce(nonce, 20_000, 10_001)).toBe(false);
    reopened.close();
  });

  it("serializes duplicate consumption across independent store instances", () => {
    const { path, store } = createStore();
    const second = new SqliteFounderGovernanceServiceNonceStore(path);
    const nonce = "c".repeat(64);

    expect(store.consumeOnce(nonce, 20_000, 10_000)).toBe(true);
    expect(second.consumeOnce(nonce, 20_000, 10_001)).toBe(false);

    second.close();
    store.close();
  });

  it("allows nonce reuse only after its stored expiry", () => {
    const { store } = createStore();
    const nonce = "d".repeat(64);

    expect(store.consumeOnce(nonce, 11_000, 10_000)).toBe(true);
    expect(store.consumeOnce(nonce, 30_000, 11_000)).toBe(true);

    store.close();
  });

  it("rejects malformed, expired, and unsafe inputs", () => {
    const { store } = createStore();

    expect(store.consumeOnce("not-a-nonce", 20_000, 10_000)).toBe(false);
    expect(store.consumeOnce("e".repeat(64), 10_000, 10_000)).toBe(false);
    expect(store.consumeOnce("f".repeat(64), 20_000, Number.NaN)).toBe(false);
    expect(store.consumeOnce("1".repeat(64), 20_000, -1)).toBe(false);

    store.close();
  });

  it("fails closed when SQLite rejects the nonce insert", () => {
    const { path, store } = createStore();
    const database = new DatabaseSync(path);

    database.exec(`
      CREATE TRIGGER reject_governance_nonce
      BEFORE INSERT ON founder_governance_service_nonces
      BEGIN
        SELECT RAISE(ABORT, 'injected database failure');
      END
    `);
    database.close();

    expect(() => store.consumeOnce("2".repeat(64), 20_000, 10_000)).toThrow(
      "Founder governance service request nonce could not be consumed",
    );

    store.close();
  });

  it("refuses a database schema newer than the application", () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-founder-governance-future-"),
    );
    directories.push(directory);

    const path = join(directory, "future.sqlite");
    const database = new DatabaseSync(path);
    database.exec("PRAGMA user_version = 99");
    database.close();

    if (process.platform !== "win32") chmodSync(path, 0o600);

    expect(() => new SqliteFounderGovernanceServiceNonceStore(path)).toThrow(
      /newer than this application/,
    );
  });

  it("rejects in-memory and relative database paths", () => {
    expect(
      () => new SqliteFounderGovernanceServiceNonceStore(":memory:"),
    ).toThrow();

    expect(
      () => new SqliteFounderGovernanceServiceNonceStore("relative.sqlite"),
    ).toThrow();
  });
});

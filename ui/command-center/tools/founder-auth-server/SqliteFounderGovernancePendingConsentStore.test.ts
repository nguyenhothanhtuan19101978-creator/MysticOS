import { createHash } from "node:crypto";
import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it } from "vitest";
import type { FounderGovernancePendingConsentCreate } from "../auth-contracts/FounderGovernancePendingConsent.js";
import { SqliteFounderGovernancePendingConsentStore } from "./SqliteFounderGovernancePendingConsentStore.js";

const NOW = 1_800_000_000_000;
const FOUNDER_ID = "FOUNDER-001";
const SESSION_ID = "a".repeat(32);
const CONSENT_ID = "00000000-0000-4000-8000-000000000001";

function challenge(seed: number): string {
  return Buffer.alloc(32, seed).toString("base64url");
}

function pendingConsent(
  overrides: Partial<FounderGovernancePendingConsentCreate> = {},
): FounderGovernancePendingConsentCreate {
  return Object.freeze({
    consentId: CONSENT_ID,
    challenge: challenge(7),
    founderId: FOUNDER_ID,
    founderSessionId: SESSION_ID,
    intent: {
      action: "RUNTIME.RESTART",
      resource: "runtime:runtime-01",
      changeSet: { reason: "Founder-approved restart", revision: 4 },
    },
    policyRevision: "rb01-founder-governance-v1",
    createdAt: NOW,
    expiresAt: NOW + 60_000,
    ...overrides,
  });
}

describe("SqliteFounderGovernancePendingConsentStore", () => {
  const stores: SqliteFounderGovernancePendingConsentStore[] = [];
  const directories: string[] = [];

  afterEach(() => {
    stores.splice(0).forEach((store) => store.close());
    directories.splice(0).forEach((path) => {
      rmSync(path, { recursive: true, force: true });
    });
  });

  function createStore() {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-founder-pending-consent-"),
    );
    directories.push(directory);
    const path = join(directory, "pending-consents.sqlite");
    const store = new SqliteFounderGovernancePendingConsentStore(path);
    stores.push(store);
    return { directory, path, store };
  }

  it("persists an immutable intent bound to the exact Founder session", () => {
    const { store } = createStore();
    const input = pendingConsent();

    expect(store.create(input)).toBe(true);
    const record = store.getPending(
      input.consentId,
      input.founderId,
      input.founderSessionId,
      NOW,
    );

    expect(record).toMatchObject({
      consentId: input.consentId,
      founderId: input.founderId,
      founderSessionId: input.founderSessionId,
      intent: input.intent,
      policyRevision: input.policyRevision,
      createdAt: NOW,
      expiresAt: NOW + 60_000,
    });
    expect(record?.requestDigest).toMatch(/^[a-f0-9]{64}$/u);
    expect(Object.isFrozen(record)).toBe(true);
    expect(Object.isFrozen(record?.intent)).toBe(true);
    expect(Object.isFrozen(record?.intent.changeSet)).toBe(true);
    expect("challenge" in (record ?? {})).toBe(false);
    expect(
      store.getPending(input.consentId, "FOUNDER-OTHER", SESSION_ID, NOW),
    ).toBeNull();
    expect(
      store.getPending(input.consentId, FOUNDER_ID, "b".repeat(32), NOW),
    ).toBeNull();
  });

  it("enforces unique consent IDs and challenge digests without replacement", () => {
    const { store } = createStore();
    const original = pendingConsent();
    expect(store.create(original)).toBe(true);

    expect(
      store.create(
        pendingConsent({
          challenge: challenge(9),
          founderId: "FOUNDER-002",
        }),
      ),
    ).toBe(false);
    expect(
      store.create(
        pendingConsent({
          consentId: "00000000-0000-4000-8000-000000000002",
        }),
      ),
    ).toBe(false);
    expect(
      store.getPending(original.consentId, FOUNDER_ID, SESSION_ID, NOW),
    ).toMatchObject({ founderId: FOUNDER_ID, intent: original.intent });
  });

  it("stores only the challenge digest and never returns the raw challenge", () => {
    const { path, store } = createStore();
    const input = pendingConsent();
    expect(store.create(input)).toBe(true);

    const database = new DatabaseSync(path);
    const row = database
      .prepare(
        "SELECT challenge_digest, record_json FROM founder_governance_pending_consents WHERE consent_id = ?",
      )
      .get(input.consentId) as {
      challenge_digest: string;
      record_json: string;
    };
    database.close();

    expect(row.challenge_digest).toBe(
      createHash("sha256").update(input.challenge, "utf8").digest("hex"),
    );
    expect(row.record_json).not.toContain(input.challenge);
  });

  it("requires the exact challenge and atomically consumes consent once", () => {
    const { store } = createStore();
    const input = pendingConsent();
    expect(store.create(input)).toBe(true);

    expect(
      store.consumeOnce(
        input.consentId,
        challenge(8),
        FOUNDER_ID,
        SESSION_ID,
        NOW,
      ),
    ).toBeNull();
    expect(
      store.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        "b".repeat(32),
        NOW,
      ),
    ).toBeNull();
    expect(
      store.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW,
      ),
    ).toMatchObject({ consentId: input.consentId, intent: input.intent });
    expect(
      store.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW + 1,
      ),
    ).toBeNull();
    expect(
      store.getPending(input.consentId, FOUNDER_ID, SESSION_ID, NOW),
    ).toBeNull();
  });

  it("preserves pending state and one-time consumption across restart", () => {
    const { path, store: first } = createStore();
    const input = pendingConsent();
    expect(first.create(input)).toBe(true);
    first.close();

    const reopened = new SqliteFounderGovernancePendingConsentStore(path);
    stores.push(reopened);
    expect(
      reopened.getPending(input.consentId, FOUNDER_ID, SESSION_ID, NOW),
    ).toMatchObject({ consentId: input.consentId, intent: input.intent });
    expect(
      reopened.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW,
      ),
    ).not.toBeNull();
    reopened.close();

    const restarted = new SqliteFounderGovernancePendingConsentStore(path);
    stores.push(restarted);
    expect(
      restarted.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW + 1,
      ),
    ).toBeNull();
  });

  it("serializes duplicate consumption across independent connections", () => {
    const { path, store: first } = createStore();
    const second = new SqliteFounderGovernancePendingConsentStore(path);
    stores.push(second);
    const input = pendingConsent();
    expect(first.create(input)).toBe(true);

    expect(
      first.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW,
      ),
    ).not.toBeNull();
    expect(
      second.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW + 1,
      ),
    ).toBeNull();
  });

  it("rejects access before creation and at the exact expiry boundary", () => {
    const { store } = createStore();
    const input = pendingConsent();
    expect(store.create(input)).toBe(true);

    expect(
      store.getPending(input.consentId, FOUNDER_ID, SESSION_ID, NOW - 1),
    ).toBeNull();
    expect(
      store.getPending(input.consentId, FOUNDER_ID, SESSION_ID, NOW + 60_000),
    ).toBeNull();
    expect(
      store.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW - 1,
      ),
    ).toBeNull();
    expect(
      store.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW + 60_000,
      ),
    ).toBeNull();
  });

  it("rejects malformed challenges, identities, clocks, and oversized TTL", () => {
    const { store } = createStore();

    expect(store.create(pendingConsent({ challenge: "not-a-challenge" }))).toBe(
      false,
    );
    expect(
      store.create(pendingConsent({ founderSessionId: "not-a-session" })),
    ).toBe(false);
    expect(store.create(pendingConsent({ expiresAt: NOW + 60_001 }))).toBe(
      false,
    );
    expect(
      store.create(
        pendingConsent({
          intent: {
            action: "RUNTIME.RESTART",
            resource: "runtime:runtime-01",
            changeSet: { unsupported: Number.POSITIVE_INFINITY },
          },
        }),
      ),
    ).toBe(false);
    expect(
      store.getPending(CONSENT_ID, FOUNDER_ID, SESSION_ID, Number.NaN),
    ).toBeNull();
  });

  it("prevents mutation and deletion of persisted consent evidence", () => {
    const { path, store } = createStore();
    const input = pendingConsent();
    expect(store.create(input)).toBe(true);

    const database = new DatabaseSync(path);
    expect(() =>
      database
        .prepare(
          "UPDATE founder_governance_pending_consents SET record_json = ? WHERE consent_id = ?",
        )
        .run("{}", input.consentId),
    ).toThrow(/immutable except one-time consumption/u);
    expect(() =>
      database
        .prepare(
          "DELETE FROM founder_governance_pending_consents WHERE consent_id = ?",
        )
        .run(input.consentId),
    ).toThrow(/evidence cannot be deleted/u);
    database.close();

    expect(
      store.getPending(input.consentId, FOUNDER_ID, SESSION_ID, NOW),
    ).toMatchObject({ consentId: input.consentId, intent: input.intent });
  });

  it("fails closed when SQLite rejects the one-time consumption update", () => {
    const { path, store } = createStore();
    const input = pendingConsent();
    expect(store.create(input)).toBe(true);

    const database = new DatabaseSync(path);
    database.exec(`
      CREATE TRIGGER reject_founder_pending_consent_consume
      BEFORE UPDATE ON founder_governance_pending_consents
      BEGIN
        SELECT RAISE(ABORT, 'injected database failure');
      END
    `);
    database.close();

    expect(() =>
      store.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW,
      ),
    ).toThrow("Founder governance pending consent could not be consumed");
  });

  it("refuses a database schema newer than the application", () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-founder-pending-consent-future-"),
    );
    directories.push(directory);
    const path = join(directory, "future.sqlite");
    const database = new DatabaseSync(path);
    database.exec("PRAGMA user_version = 99");
    database.close();
    if (process.platform !== "win32") chmodSync(path, 0o600);

    expect(() => new SqliteFounderGovernancePendingConsentStore(path)).toThrow(
      /newer than this application/u,
    );
  });

  it("rejects relative and in-memory paths and closed-store operations", () => {
    expect(
      () =>
        new SqliteFounderGovernancePendingConsentStore(
          "pending-consents.sqlite",
        ),
    ).toThrow(/absolute persistent SQLite path/u);
    expect(
      () => new SqliteFounderGovernancePendingConsentStore(":memory:"),
    ).toThrow(/absolute persistent SQLite path/u);

    const { store } = createStore();
    const input = pendingConsent();
    store.close();
    expect(store.create(input)).toBe(false);
    expect(
      store.getPending(input.consentId, FOUNDER_ID, SESSION_ID, NOW),
    ).toBeNull();
    expect(
      store.consumeOnce(
        input.consentId,
        input.challenge,
        FOUNDER_ID,
        SESSION_ID,
        NOW,
      ),
    ).toBeNull();
    store.close();
  });
});

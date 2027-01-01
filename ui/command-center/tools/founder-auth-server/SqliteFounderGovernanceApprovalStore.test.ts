import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it } from "vitest";
import {
  FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
  FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
  FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
  type FounderGovernanceApprovalRecord,
} from "../auth-contracts/FounderGovernanceApproval.js";
import { SqliteFounderGovernanceApprovalStore } from "./SqliteFounderGovernanceApprovalStore.js";

const NOW = 1_800_000_000_000;

function approval(
  overrides: Partial<FounderGovernanceApprovalRecord> = {},
): FounderGovernanceApprovalRecord {
  return Object.freeze({
    schemaVersion: 1,
    approvalId: "00000000-0000-4000-8000-000000000001",
    founderId: "FOUNDER-001",
    founderSessionId: "a".repeat(32),
    action: "RUNTIME.RESTART",
    resource: "runtime:runtime-01",
    requestDigest: "b".repeat(64),
    digestAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
    canonicalizationVersion:
      FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
    policyRevision: "rb01-founder-governance-v1",
    approvedAt: NOW,
    expiresAt: NOW + 60_000,
    nonce: "c".repeat(64),
    signatureAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
    signingKeyId: "founder-governance-test-key-01",
    signature: Buffer.alloc(64, 7).toString("base64url"),
    ...overrides,
  });
}

describe("SqliteFounderGovernanceApprovalStore", () => {
  const stores: SqliteFounderGovernanceApprovalStore[] = [];
  const directories: string[] = [];

  afterEach(() => {
    stores.splice(0).forEach(store => store.close());
    directories.splice(0).forEach(path => {
      rmSync(path, { recursive: true, force: true });
    });
  });

  function createStore() {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-founder-governance-approvals-"),
    );
    directories.push(directory);
    const path = join(directory, "approvals.sqlite");
    const store = new SqliteFounderGovernanceApprovalStore(path);
    stores.push(store);
    return { directory, path, store };
  }

  it("persists and reads an immutable, complete approval record", () => {
    const { store } = createStore();
    const record = approval();

    expect(store.create(record)).toBe(true);
    const stored = store.get(record.approvalId);
    expect(stored).toEqual(record);
    expect(Object.isFrozen(stored)).toBe(true);
    expect(store.get("not-an-approval-id")).toBeNull();
  });

  it("enforces unique approval IDs and nonces without replacing an existing record", () => {
    const { store } = createStore();
    const original = approval();

    expect(store.create(original)).toBe(true);
    expect(
      store.create(
        approval({
          founderId: "FOUNDER-002",
          nonce: "d".repeat(64),
        }),
      ),
    ).toBe(false);
    expect(
      store.create(
        approval({
          approvalId: "00000000-0000-4000-8000-000000000002",
        }),
      ),
    ).toBe(false);
    expect(store.get(original.approvalId)).toEqual(original);
  });

  it("consumes a valid approval once and rejects replay", () => {
    const { store } = createStore();
    const record = approval();
    expect(store.create(record)).toBe(true);

    expect(
      store.consumeOnce(record.approvalId, record.nonce, NOW),
    ).toEqual(record);
    expect(
      store.consumeOnce(record.approvalId, record.nonce, NOW + 1),
    ).toBeNull();
    // Read access remains available for later audit/verification; consumption is separate.
    expect(store.get(record.approvalId)).toEqual(record);
  });

  it("shares persisted and consumed state across independent connections and restart", () => {
    const { path, store: first } = createStore();
    const record = approval();
    const second = new SqliteFounderGovernanceApprovalStore(path);
    stores.push(second);

    expect(first.create(record)).toBe(true);
    expect(second.get(record.approvalId)).toEqual(record);
    expect(
      second.consumeOnce(record.approvalId, record.nonce, NOW),
    ).toEqual(record);
    expect(
      first.consumeOnce(record.approvalId, record.nonce, NOW + 1),
    ).toBeNull();

    first.close();
    const reopened = new SqliteFounderGovernanceApprovalStore(path);
    stores.push(reopened);
    expect(reopened.get(record.approvalId)).toEqual(record);
    expect(
      reopened.consumeOnce(record.approvalId, record.nonce, NOW + 2),
    ).toBeNull();
  });

  it("rejects consumption before approval time and at the exact expiry boundary", () => {
    const { store } = createStore();
    const record = approval();
    expect(store.create(record)).toBe(true);

    expect(
      store.consumeOnce(record.approvalId, record.nonce, NOW - 1),
    ).toBeNull();
    expect(
      store.consumeOnce(record.approvalId, record.nonce, record.expiresAt),
    ).toBeNull();
    expect(
      store.consumeOnce(record.approvalId, record.nonce, NOW),
    ).toEqual(record);
  });

  it("rejects malformed IDs, nonces, clocks, and invalid signed records", () => {
    const { store } = createStore();
    const record = approval();

    expect(store.create(approval({ signature: "bad" }))).toBe(false);
    expect(store.create(approval({ requestDigest: "bad" }))).toBe(false);
    expect(store.create(approval({ expiresAt: NOW + 60_001 }))).toBe(false);
    expect(
      store.create(approval({ founderSessionId: "not-a-session-id" })),
    ).toBe(false);
    expect(store.get("not-an-approval-id")).toBeNull();
    expect(
      store.consumeOnce(record.approvalId, "bad", NOW),
    ).toBeNull();
    expect(
      store.consumeOnce(record.approvalId, record.nonce, Number.NaN),
    ).toBeNull();
  });

  it("prevents mutation and deletion of durable approval evidence", () => {
    const { path, store } = createStore();
    const record = approval();
    expect(store.create(record)).toBe(true);

    const database = new DatabaseSync(path);
    expect(() =>
      database
        .prepare(
          "UPDATE founder_governance_approvals SET record_json = ? WHERE approval_id = ?",
        )
        .run("{}", record.approvalId),
    ).toThrow(/immutable except one-time consumption/u);
    expect(() =>
      database
        .prepare(
          "DELETE FROM founder_governance_approvals WHERE approval_id = ?",
        )
        .run(record.approvalId),
    ).toThrow(/cannot be deleted/u);
    database.close();

    expect(store.get(record.approvalId)).toEqual(record);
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

    expect(
      () => new SqliteFounderGovernanceApprovalStore(path),
    ).toThrow(/newer than this application/u);
  });

  it("rejects relative paths and closed-store operations", () => {
    expect(
      () => new SqliteFounderGovernanceApprovalStore("approvals.sqlite"),
    ).toThrow(/absolute persistent SQLite path/u);

    const { store } = createStore();
    store.close();
    expect(store.create(approval())).toBe(false);
    expect(store.get(approval().approvalId)).toBeNull();
    expect(
      store.consumeOnce(approval().approvalId, approval().nonce, NOW),
    ).toBeNull();
    store.close();
  });
});

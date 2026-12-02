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
      .toBe(6);
    check.close();
    expect(migrated.countPending(10_000)).toBe(0);
  });

  it("persists QR pairing and allows only the bound desktop to consume the paired identity once", () => {
    const { first, second } = createPair();
    const pairingDigest = "a".repeat(64);
    const desktopDigest = "b".repeat(64);
    expect(first.createQrPairing(pairingDigest, desktopDigest, 10_000, 190_000)).toBe(true);
    expect(second.getQrPairingStatus(desktopDigest, 10_001)).toBe("pending");
    expect(second.getQrPairingStatus("c".repeat(64), 10_001)).toBeNull();
    expect(first.completeQrPairing(pairingDigest, {
      id: "zalo-qr-user",
      name: "QR User",
      pictureUrl: null,
      isSensitive: null,
    }, 10_002)).toBe(true);
    expect(second.getQrPairingStatus(desktopDigest, 10_003)).toBe("paired");
    expect(second.consumeQrPairingForDesktop("c".repeat(64), 10_003)).toBeNull();
    expect(second.consumeQrPairingForDesktop(desktopDigest, 10_003)).toEqual({
      id: "zalo-qr-user",
      name: "QR User",
      pictureUrl: null,
      isSensitive: null,
    });
    expect(first.consumeQrPairingForDesktop(desktopDigest, 10_004)).toBeNull();
  });

  it("rejects expired and duplicate QR pairing completion", () => {
    const { first } = createPair();
    const pairingDigest = "d".repeat(64);
    const desktopDigest = "e".repeat(64);
    expect(first.createQrPairing(pairingDigest, desktopDigest, 20_000, 200_000)).toBe(true);
    const profile = {
      id: "zalo-expired-user",
      name: "Expired",
      pictureUrl: null,
      isSensitive: null,
    };
    expect(first.completeQrPairing(pairingDigest, profile, 200_000)).toBe(false);
    expect(first.completeQrPairing(pairingDigest, profile, 20_001)).toBe(true);
    expect(first.completeQrPairing(pairingDigest, profile, 20_002)).toBe(false);
    expect(first.consumeQrPairingForDesktop(desktopDigest, 200_000)).toBeNull();
  });

  it("stores a durable one-to-one Founder-Zalo mapping and rejects reassignment", () => {
    const { first, second } = createPair();
    expect(first.linkFounderIdentity("zalo-user-1", "FOUNDER-001", 10_000)).toBe("linked");
    expect(second.getLinkedFounderIdentity("zalo-user-1")).toBe("FOUNDER-001");
    expect(second.linkFounderIdentity("zalo-user-1", "FOUNDER-001", 10_001)).toBe("already-linked");
    expect(second.linkFounderIdentity("zalo-user-1", "FOUNDER-002", 10_002)).toBe("conflict");
    expect(second.linkFounderIdentity("zalo-user-2", "FOUNDER-001", 10_003)).toBe("conflict");
    expect(first.getLinkedFounderIdentity("zalo-user-2")).toBeNull();
  });

  it("preserves Founder-Zalo identity links across database restart", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-link-restart-"));
    directories.push(directory);
    const path = join(directory, "auth.sqlite");
    const first = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    expect(first.linkFounderIdentity("zalo-user-3", "FOUNDER-003", 10_000)).toBe("linked");
    first.close();
    const reopened = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    stores.push(reopened);
    expect(reopened.getLinkedFounderIdentity("zalo-user-3")).toBe("FOUNDER-003");
  });

  it("persists separate Founder-link and Founder-login failure windows across instances and restarts", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-lockout-restart-"));
    directories.push(directory);
    const path = join(directory, "auth.sqlite");
    const first = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    expect(first.recordStepUpFailure("zalo-user-77:link", 10_000, 900_000)).toBe(1);
    expect(first.recordStepUpFailure("zalo-user-77:link", 10_001, 900_000)).toBe(2);
    expect(first.recordStepUpFailure("zalo-user-77:login", 10_002, 900_000)).toBe(1);
    first.close();

    const reopened = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    stores.push(reopened);
    expect(reopened.getStepUpFailureCount("zalo-user-77:link", 10_003, 900_000)).toBe(2);
    expect(reopened.getStepUpFailureCount("zalo-user-77:login", 10_003, 900_000)).toBe(1);
    expect(reopened.getStepUpFailureCount("zalo-user-88:link", 10_003, 900_000)).toBe(0);
    expect(reopened.getStepUpFailureCount("zalo-user-77:link", 910_000, 900_000)).toBe(0);
    expect(reopened.recordStepUpFailure("zalo-user-77:link", 910_001, 900_000)).toBe(1);
    reopened.clearStepUpFailures("zalo-user-77:login");
    expect(reopened.getStepUpFailureCount("zalo-user-77:login", 910_002, 900_000)).toBe(0);
  });

  it("atomically reserves the five in-flight Founder attempts across store instances", () => {
    const { first, second } = createPair();
    const reservations = Array.from({ length: 5 }, (_, index) =>
      (index % 2 === 0 ? first : second).reserveStepUpAttempt(
        "hashed-zalo-identity:link", 50_000 + index, 900_000, 5,
      ),
    );
    expect(reservations.every(value => value.reservationId !== null)).toBe(true);
    const blocked = second.reserveStepUpAttempt(
      "hashed-zalo-identity:link", 50_010, 900_000, 5,
    );
    expect(blocked.reservationId).toBeNull();
    expect(blocked.retryAfterMs).toBeGreaterThan(0);

    first.finishStepUpAttempt(reservations[0].reservationId!, "hashed-zalo-identity:link", 50_020, true);
    const afterFailure = second.reserveStepUpAttempt(
      "hashed-zalo-identity:link", 50_021, 900_000, 5,
    );
    expect(afterFailure.reservationId).toBeNull();

    second.finishStepUpAttempt(reservations[1].reservationId!, "hashed-zalo-identity:link", 50_022, false);
    const afterRelease = first.reserveStepUpAttempt(
      "hashed-zalo-identity:link", 50_023, 900_000, 5,
    );
    expect(afterRelease.reservationId).not.toBeNull();
    first.finishStepUpAttempt(afterRelease.reservationId!, "hashed-zalo-identity:link", 50_024, false);
    for (const reservation of reservations.slice(2)) {
      first.finishStepUpAttempt(reservation.reservationId!, "hashed-zalo-identity:link", 50_025, false);
    }
  });

  it("retains failures from concurrent attempts that finish after a successful reset", () => {
    const { first, second } = createPair();
    const successfulAttempt = first.reserveStepUpAttempt("identity:link", 20_000, 900_000, 5);
    const concurrentBadAttempt = second.reserveStepUpAttempt("identity:link", 20_001, 900_000, 5);
    first.clearStepUpFailures("identity:link");
    second.finishStepUpAttempt(
      concurrentBadAttempt.reservationId!, "identity:link", 20_002, true,
    );
    expect(first.getStepUpFailureCount("identity:link", 20_003, 900_000)).toBe(1);
    first.finishStepUpAttempt(successfulAttempt.reservationId!, "identity:link", 20_004, false);
  });

  it("expires abandoned in-flight reservations after the bounded request lease", () => {
    const { first, second } = createPair();
    const firstAttempt = first.reserveStepUpAttempt("identity:login", 10_000, 900_000, 5);
    expect(firstAttempt.reservationId).not.toBeNull();
    const retried = second.reserveStepUpAttempt("identity:login", 40_001, 900_000, 5);
    expect(retried.reservationId).not.toBeNull();
    first.finishStepUpAttempt(firstAttempt.reservationId!, "identity:login", 40_002, true);
    expect(second.getStepUpFailureCount("identity:login", 40_003, 900_000)).toBe(0);
    second.finishStepUpAttempt(retried.reservationId!, "identity:login", 40_004, false);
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

  it("atomically consumes a Founder step-up nonce once across store instances", async () => {
    const { first, second } = createPair();
    const nonce = "a".repeat(64);
    const results = await Promise.all([
      first.consumeOnce(nonce, 10_000, 1_000),
      second.consumeOnce(nonce, 10_000, 1_000),
    ]);

    expect(results.filter(Boolean)).toHaveLength(1);
    expect(results.filter(value => !value)).toHaveLength(1);
    await expect(first.consumeOnce(nonce, 10_000, 1_001)).resolves.toBe(false);
  });

  it("persists consumed Founder nonces across database restart", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-nonce-restart-"));
    directories.push(directory);
    const path = join(directory, "auth.sqlite");
    const first = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    expect(await first.consumeOnce("b".repeat(64), 20_000, 1_000)).toBe(true);
    first.close();

    const reopened = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    stores.push(reopened);
    await expect(reopened.consumeOnce("b".repeat(64), 20_000, 1_001)).resolves.toBe(false);
  });

  it("rejects malformed or expired nonce consumption and prunes expired nonce rows", async () => {
    const { first, second } = createPair();
    const nonce = "c".repeat(64);
    await expect(first.consumeOnce("not-a-nonce", 10_000, 1_000)).resolves.toBe(false);
    await expect(first.consumeOnce(nonce, 1_000, 1_000)).resolves.toBe(false);
    expect(await first.consumeOnce(nonce, 2_000, 1_000)).toBe(true);

    first.prune(2_000);
    await expect(second.consumeOnce(nonce, 3_000, 2_000)).resolves.toBe(true);
  });

  it("upgrades a genuine schema version 1 database through the current durable Founder schema", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-zalo-nonce-migrate-"));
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
      CREATE INDEX idx_zalo_pending_expiry
        ON zalo_pending_authorizations(expires_at_ms);
      CREATE TABLE zalo_sessions (
        token_digest TEXT PRIMARY KEY,
        profile_json TEXT NOT NULL,
        expires_at_ms INTEGER NOT NULL
      );
      CREATE INDEX idx_zalo_sessions_expiry
        ON zalo_sessions(expires_at_ms);
      PRAGMA user_version = 1;
    `);
    legacy.close();

    const migrated = new SqliteZaloAuthenticationStore(path, Buffer.alloc(32, 7));
    stores.push(migrated);
    const check = new DatabaseSync(path);
    const { tableNames, pendingColumns, schemaVersion } = (() => {
      try {
        return {
          schemaVersion: (check.prepare("PRAGMA user_version").get() as { user_version: number }).user_version,
          tableNames: (check.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as
            Array<{ name: string }>).map(row => row.name),
          pendingColumns: (check.prepare("PRAGMA table_info(zalo_pending_authorizations)").all() as
            Array<{ name: string }>).map(row => row.name),
        };
      } finally {
        check.close();
      }
    })();
    expect(schemaVersion).toBe(6);
    expect(tableNames).toContain("zalo_founder_step_up_nonces");
    expect(tableNames).toContain("zalo_founder_identity_links");
    expect(tableNames).toContain("zalo_founder_step_up_failures");
    expect(tableNames).toContain("zalo_founder_step_up_reservations");
    expect(tableNames).toContain("zalo_qr_pairings");
    expect(pendingColumns).toContain("pairing_digest");
  });

  it("refuses an in-memory database path", () => {
    expect(() => new SqliteZaloAuthenticationStore(":memory:", Buffer.alloc(32, 7))).toThrow(/persistent/);
  });
});

import { mkdtempSync, rmSync, chmodSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SqliteFounderIdentityRegistry } from "./SqliteFounderIdentityRegistry.js";

describe("SqliteFounderIdentityRegistry", () => {
  const registries: SqliteFounderIdentityRegistry[] = [];
  const directories: string[] = [];

  afterEach(() => {
    registries.splice(0).forEach(registry => registry.close());
    directories.splice(0).forEach(directory => rmSync(directory, { recursive: true, force: true }));
  });

  function createRegistry() {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-identities-"));
    directories.push(directory);
    const path = join(directory, "identity-registry.sqlite");
    const registry = new SqliteFounderIdentityRegistry(path);
    registries.push(registry);
    return { directory, path, registry };
  }

  function provision(registry: SqliteFounderIdentityRegistry, identityId = "FOUNDER-001") {
    return registry.provisionFounder({
      identityId,
      operatorId: "operator-console",
      reason: "Approved by the deployment identity owner",
      confirmation: `PROVISION FOUNDER ${identityId}`,
      now: 1_800_000_000_000,
    });
  }

  it("provisions an explicit operator-attested Founder and resolves only that active verified identity", async () => {
    const { registry } = createRegistry();
    const record = provision(registry);

    expect(record).toMatchObject({
      id: "FOUNDER-001",
      type: "FOUNDER",
      status: "ACTIVE",
      verified: true,
      verificationSource: "LOCAL_OPERATOR_ATTESTATION",
      provisionedBy: "operator-console",
    });
    await expect(registry.resolve("FOUNDER-001")).resolves.toEqual({
      id: "FOUNDER-001",
      type: "FOUNDER",
      verified: true,
      active: true,
    });
    await expect(registry.resolve("FOUNDER-002")).resolves.toBeNull();
    expect(registry.verifyAuditIntegrity()).toBe(true);
  });

  it("requires the exact confirmation phrase and bounded operator metadata", () => {
    const { registry } = createRegistry();
    expect(() => registry.provisionFounder({
      identityId: "FOUNDER-001",
      operatorId: "operator-console",
      reason: "Approved by the deployment identity owner",
      confirmation: "yes",
      now: 1_800_000_000_000,
    })).toThrow(/confirmation did not match/);

    expect(() => registry.provisionFounder({
      identityId: "FOUNDER-001",
      operatorId: "operator-console",
      reason: "short",
      confirmation: "PROVISION FOUNDER FOUNDER-001",
      now: 1_800_000_000_000,
    })).toThrow(/Provisioning reason/);
    expect(registry.getRecord("FOUNDER-001")).toBeNull();
    expect(registry.getAuditEvents()).toHaveLength(0);
  });

  it("does not allow duplicate provisioning or replacement of an existing identity", () => {
    const { registry } = createRegistry();
    provision(registry);
    expect(() => registry.provisionFounder({
      identityId: "FOUNDER-001",
      operatorId: "different-operator",
      reason: "Attempted replacement of an already provisioned identity",
      confirmation: "PROVISION FOUNDER FOUNDER-001",
      now: 1_800_000_000_100,
    })).toThrow(/may already exist/);
    expect(registry.getRecord("FOUNDER-001")?.provisionedBy).toBe("operator-console");
    expect(registry.getAuditEvents()).toHaveLength(1);
  });

  it("revokes an identity permanently and causes the resolver to fail closed", async () => {
    const { registry } = createRegistry();
    provision(registry);

    expect(registry.revokeFounder({
      identityId: "FOUNDER-001",
      operatorId: "security-operator",
      reason: "Credential compromise confirmed by incident response",
      now: 1_800_000_001_000,
    })).toBe(true);
    await expect(registry.resolve("FOUNDER-001")).resolves.toBeNull();
    expect(registry.getRecord("FOUNDER-001")).toMatchObject({
      status: "REVOKED",
      verified: true,
      revokedAt: 1_800_000_001_000,
      revocationReason: "Credential compromise confirmed by incident response",
    });
    expect(registry.revokeFounder({
      identityId: "FOUNDER-001",
      operatorId: "security-operator",
      reason: "Repeated revocation attempt after prior revocation",
      now: 1_800_000_002_000,
    })).toBe(false);
    expect(registry.getAuditEvents().map(event => event.eventType)).toEqual([
      "IDENTITY_PROVISIONED",
      "IDENTITY_REVOKED",
    ]);
  });

  it("does not permit re-provisioning a revoked identity", () => {
    const { registry } = createRegistry();
    provision(registry);
    registry.revokeFounder({
      identityId: "FOUNDER-001",
      operatorId: "security-operator",
      reason: "Identity retired after operator review",
      now: 1_800_000_001_000,
    });
    expect(() => provision(registry)).toThrow(/may already exist/);
    expect(registry.getRecord("FOUNDER-001")?.status).toBe("REVOKED");
  });

  it("enforces one-way revocation and immutable audit rows at the SQLite layer", () => {
    const { path, registry } = createRegistry();
    provision(registry);
    registry.revokeFounder({
      identityId: "FOUNDER-001",
      operatorId: "security-operator",
      reason: "Identity retired after operator review",
      now: 1_800_000_001_000,
    });

    const database = new DatabaseSync(path);
    expect(() => database.prepare(`
      INSERT INTO founder_identity_registry (
        identity_id, identity_type, status, verified, verified_at_ms,
        verification_source, provisioned_by, provisioned_at_ms,
        revoked_at_ms, revocation_reason
      ) VALUES (?, 'FOUNDER', 'ACTIVE', 1, ?, 'LOCAL_OPERATOR_ATTESTATION',
                'unreviewed-sql', ?, NULL, NULL)
    `).run("FOUNDER-002", 1_800_000_000_000, 1_800_000_000_000))
      .toThrow(/provisioning audit event is required/);
    expect(() => database.prepare(`
      UPDATE founder_identity_registry
      SET status = 'ACTIVE', revoked_at_ms = NULL, revocation_reason = NULL
      WHERE identity_id = ?
    `).run("FOUNDER-001")).toThrow(/one-way revocation/);
    expect(() => database.prepare(
      "DELETE FROM founder_identity_registry WHERE identity_id = ?",
    ).run("FOUNDER-001")).toThrow(/cannot be deleted/);
    expect(() => database.prepare(
      "UPDATE founder_identity_audit SET reason = ?",
    ).run("rewrite")).toThrow(/audit events are immutable/);
    expect(() => database.prepare(
      "DELETE FROM founder_identity_audit",
    ).run()).toThrow(/audit events cannot be deleted/);
    database.close();
    expect(registry.getRecord("FOUNDER-001")?.status).toBe("REVOKED");
    expect(registry.verifyAuditIntegrity()).toBe(true);
  });

  it("persists identity records and audit history across database restart", async () => {
    const { path } = createRegistry();
    const first = registries.pop()!;
    provision(first);
    first.close();

    const reopened = new SqliteFounderIdentityRegistry(path);
    registries.push(reopened);
    await expect(reopened.resolve("FOUNDER-001")).resolves.toMatchObject({
      id: "FOUNDER-001", type: "FOUNDER", verified: true, active: true,
    });
    expect(reopened.getAuditEvents()).toHaveLength(1);
    expect(reopened.verifyAuditIntegrity()).toBe(true);
  });

  it("detects audit tampering and blocks further writes", async () => {
    const { path, registry } = createRegistry();
    provision(registry);
    const database = new DatabaseSync(path);
    // Simulate a database administrator bypassing application-level immutable triggers.
    database.exec("DROP TRIGGER founder_identity_audit_no_update");
    database.prepare(
      "UPDATE founder_identity_audit SET reason = ? WHERE event_type = ?",
    ).run("tampered audit reason", "IDENTITY_PROVISIONED");
    database.close();

    expect(registry.verifyAuditIntegrity()).toBe(false);
    await expect(registry.resolve("FOUNDER-001")).resolves.toBeNull();
    expect(() => provision(registry)).toThrow(/audit integrity/);
    expect(registry.getRecord("FOUNDER-001")?.status).toBe("ACTIVE");
  });

  it("rejects future schema versions", () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-registry-schema-"));
    directories.push(directory);
    const path = join(directory, "identity-registry.sqlite");
    const database = new DatabaseSync(path);
    database.exec("PRAGMA user_version = 99");
    database.close();
    if (process.platform !== "win32") chmodSync(path, 0o600);

    expect(() => new SqliteFounderIdentityRegistry(path))
      .toThrow(/newer than this application/);
  });

  it("rejects insecure database directories on POSIX systems", () => {
    if (process.platform === "win32") return;
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-registry-perms-"));
    directories.push(directory);
    chmodSync(directory, 0o755);
    expect(() => new SqliteFounderIdentityRegistry(join(directory, "registry.sqlite")))
      .toThrow(/directory permissions must be private/);
  });

  it("fails closed for a closed database when used as an identity resolver", async () => {
    const { registry } = createRegistry();
    provision(registry);
    registry.close();
    registry.close();
    await expect(registry.resolve("FOUNDER-001")).resolves.toBeNull();
  });
});

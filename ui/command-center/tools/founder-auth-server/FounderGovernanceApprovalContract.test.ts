import { describe, expect, it } from "vitest";
import {
  canonicalizeFounderGovernanceJson,
  createFounderGovernanceApprovalDigest,
  hasFounderGovernanceControlCharacters,
  createFounderGovernanceApprovalSigningPayload,
  type FounderGovernanceApprovalUnsignedRecord,
  type FounderGovernanceApprovalIntent,
} from "../auth-contracts/FounderGovernanceApproval.js";

const POLICY_REVISION = "rb01-founder-governance-v1";

const INTENT: FounderGovernanceApprovalIntent = {
  action: "RUNTIME.RESTART",
  resource: "runtime:runtime-01",
  changeSet: {
    runtimeId: "runtime-01",
    reason: "Founder-approved recovery",
    options: { force: false, timeoutMs: 5000 },
  },
};

describe("FounderGovernanceApproval contract", () => {
  it("produces the same digest for equivalent objects with different property insertion order", () => {
    const first = createFounderGovernanceApprovalDigest(
      INTENT,
      POLICY_REVISION,
    );
    const second = createFounderGovernanceApprovalDigest(
      {
        action: INTENT.action,
        resource: INTENT.resource,
        changeSet: {
          options: { timeoutMs: 5000, force: false },
          reason: "Founder-approved recovery",
          runtimeId: "runtime-01",
        },
      },
      POLICY_REVISION,
    );

    expect(first).toMatch(/^[a-f0-9]{64}$/u);
    expect(second).toBe(first);
  });

  it("binds action, resource, policy revision, and every change-set value into the digest", () => {
    const baseline = createFounderGovernanceApprovalDigest(
      INTENT,
      POLICY_REVISION,
    );
    expect(
      createFounderGovernanceApprovalDigest(
        { ...INTENT, action: "RUNTIME.STOP" },
        POLICY_REVISION,
      ),
    ).not.toBe(baseline);
    expect(
      createFounderGovernanceApprovalDigest(
        { ...INTENT, resource: "runtime:runtime-02" },
        POLICY_REVISION,
      ),
    ).not.toBe(baseline);
    expect(
      createFounderGovernanceApprovalDigest(
        INTENT,
        "rb01-founder-governance-v2",
      ),
    ).not.toBe(baseline);
    expect(
      createFounderGovernanceApprovalDigest(
        { ...INTENT, changeSet: { runtimeId: "runtime-02" } },
        POLICY_REVISION,
      ),
    ).not.toBe(baseline);
  });

  it("rejects ASCII control characters in approval identifiers", () => {
    const newline = String.fromCharCode(10);
    const deleteCharacter = String.fromCharCode(127);

    expect(
      hasFounderGovernanceControlCharacters("runtime" + newline + "restart"),
    ).toBe(true);
    expect(
      hasFounderGovernanceControlCharacters("runtime" + deleteCharacter),
    ).toBe(true);
    expect(hasFounderGovernanceControlCharacters("runtime-restart")).toBe(
      false,
    );
    expect(() =>
      createFounderGovernanceApprovalDigest(
        { ...INTENT, action: "RUNTIME" + newline + "RESTART" },
        POLICY_REVISION,
      ),
    ).toThrow();
  });
  it("rejects values that cannot be represented by the versioned canonical JSON contract", () => {
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    const withUndefined = { value: undefined };
    const withNonFiniteNumber = { value: Number.NaN };
    const withDate = { value: new Date(0) };
    const sparse = new Array(2);
    const accessor = Object.defineProperty({}, "value", {
      enumerable: true,
      get: () => "unstable",
    });

    for (const value of [
      cyclic,
      withUndefined,
      withNonFiniteNumber,
      withDate,
      sparse,
      accessor,
    ]) {
      expect(() => canonicalizeFounderGovernanceJson(value)).toThrow();
      expect(() =>
        createFounderGovernanceApprovalDigest(
          { ...INTENT, changeSet: value as never },
          POLICY_REVISION,
        ),
      ).toThrow();
    }
  });

  it("rejects accessor-backed and unexpected approval intent fields", () => {
    const accessorIntent = Object.defineProperties(
      {},
      {
        action: { enumerable: true, get: () => INTENT.action },
        resource: { enumerable: true, value: INTENT.resource },
        changeSet: { enumerable: true, value: INTENT.changeSet },
      },
    );
    const extendedIntent = {
      ...INTENT,
      unreviewedField: "must not be ignored",
    };

    expect(() =>
      createFounderGovernanceApprovalDigest(
        accessorIntent as FounderGovernanceApprovalIntent,
        POLICY_REVISION,
      ),
    ).toThrow();
    expect(() =>
      createFounderGovernanceApprovalDigest(
        extendedIntent as unknown as FounderGovernanceApprovalIntent,
        POLICY_REVISION,
      ),
    ).toThrow();
  });

  it("builds a deterministic signing payload containing the complete unsigned approval record", () => {
    const record: FounderGovernanceApprovalUnsignedRecord = {
      schemaVersion: 1,
      approvalId: "00000000-0000-4000-8000-000000000001",
      founderId: "FOUNDER-001",
      founderSessionId: "b".repeat(32),
      action: INTENT.action,
      resource: INTENT.resource,
      requestDigest: createFounderGovernanceApprovalDigest(
        INTENT,
        POLICY_REVISION,
      ),
      digestAlgorithm: "sha256",
      canonicalizationVersion: "mysticos-founder-governance-json-v1",
      policyRevision: POLICY_REVISION,
      approvedAt: 1_800_000_000_000,
      expiresAt: 1_800_000_060_000,
      nonce: "c".repeat(64),
      signatureAlgorithm: "Ed25519",
      signingKeyId: "founder-governance-test-key-01",
    };

    const first = createFounderGovernanceApprovalSigningPayload(record);
    const second = createFounderGovernanceApprovalSigningPayload({ ...record });

    expect(Buffer.from(first).toString("utf8")).toBe(
      Buffer.from(second).toString("utf8"),
    );
    expect(Buffer.from(first).toString("utf8")).toContain(record.requestDigest);
    expect(Buffer.from(first).toString("utf8")).toContain(
      record.policyRevision,
    );
  });
});

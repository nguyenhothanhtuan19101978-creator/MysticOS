import {
  generateKeyPairSync,
  sign as signBytes,
  verify as verifyBytes,
} from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { FounderAuthenticatedSession } from "./FounderAuthenticationSessionService.js";
import { FounderGovernanceApprovalService } from "./FounderGovernanceApprovalService.js";
import {
  createFounderGovernanceApprovalDigest,
  createFounderGovernanceApprovalSigningPayload,
  FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS,
  type FounderGovernanceApprovalIntent,
  type FounderGovernanceApprovalRecord,
  type FounderGovernanceApprovalUnsignedRecord,
} from "../auth-contracts/FounderGovernanceApproval.js";

const SESSION_TOKEN = "a".repeat(64);
const NOW = 1_800_000_000_000;
const POLICY_REVISION = "rb01-founder-governance-v1";
const INTENT: FounderGovernanceApprovalIntent = {
  action: "RUNTIME.RESTART",
  resource: "runtime:runtime-01",
  changeSet: {
    runtimeId: "runtime-01",
    reason: "Founder-approved recovery",
    options: { force: false },
  },
};

const ACTIVE_SESSION: FounderAuthenticatedSession = {
  founderId: "FOUNDER-001",
  sessionId: "b".repeat(32),
  authenticatedAt: NOW - 1000,
  lastActiveAt: NOW,
};

function createHarness(
  options: {
    now?: () => number;
    resolve?: (token: string) => Promise<FounderAuthenticatedSession | null>;
    sign?: (payload: Uint8Array) => Uint8Array | Promise<Uint8Array>;
    create?: (
      record: FounderGovernanceApprovalRecord,
    ) => boolean | Promise<boolean>;
  } = {},
) {
  const keys = generateKeyPairSync("ed25519");
  const sessions = {
    resolve: vi.fn(
      options.resolve ??
        (async (token: string) =>
          token === SESSION_TOKEN ? ACTIVE_SESSION : null),
    ),
  };
  const records: FounderGovernanceApprovalRecord[] = [];
  const store = {
    create: vi.fn(
      options.create ??
        (async (record: FounderGovernanceApprovalRecord) => {
          records.push(record);
          return true;
        }),
    ),
  };
  const signer = {
    keyId: "founder-governance-test-key-01",
    sign: vi.fn(
      options.sign ??
        ((payload: Uint8Array) =>
          signBytes(null, Buffer.from(payload), keys.privateKey)),
    ),
  };
  const service = new FounderGovernanceApprovalService({
    sessions,
    store,
    signer,
    policyRevision: POLICY_REVISION,
    now: options.now ?? (() => NOW),
  });

  return {
    service,
    sessions,
    store,
    signer,
    records,
    publicKey: keys.publicKey,
  };
}

describe("FounderGovernanceApprovalService", () => {
  it("issues a signed approval bound to the live Founder session and exact request", async () => {
    const harness = createHarness();
    const record = await harness.service.approve(SESSION_TOKEN, INTENT);

    expect(record).not.toBeNull();
    expect(record).toMatchObject({
      schemaVersion: 1,
      founderId: ACTIVE_SESSION.founderId,
      founderSessionId: ACTIVE_SESSION.sessionId,
      action: INTENT.action,
      resource: INTENT.resource,
      requestDigest: createFounderGovernanceApprovalDigest(
        INTENT,
        POLICY_REVISION,
      ),
      digestAlgorithm: "sha256",
      canonicalizationVersion: "mysticos-founder-governance-json-v1",
      policyRevision: POLICY_REVISION,
      approvedAt: NOW,
      expiresAt: NOW + FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS,
      signatureAlgorithm: "Ed25519",
      signingKeyId: harness.signer.keyId,
    });
    expect(record?.approvalId).toMatch(/^[0-9a-f-]{36}$/u);
    expect(record?.nonce).toMatch(/^[a-f0-9]{64}$/u);
    expect(record?.signature).toMatch(/^[A-Za-z0-9_-]{86}$/u);
    expect(Object.isFrozen(record)).toBe(true);
    expect(record).not.toHaveProperty("sessionToken");
    expect(harness.sessions.resolve).toHaveBeenCalledTimes(2);
    expect(harness.store.create).toHaveBeenCalledWith(record);
    expect(harness.records).toEqual([record]);

    const { signature, ...unsigned } = record!;
    const payload = createFounderGovernanceApprovalSigningPayload(
      unsigned as FounderGovernanceApprovalUnsignedRecord,
    );
    expect(
      verifyBytes(
        null,
        Buffer.from(payload),
        harness.publicKey,
        Buffer.from(signature, "base64url"),
      ),
    ).toBe(true);
  });

  it("does not create an approval for a malformed or unresolved session token", async () => {
    const harness = createHarness();
    await expect(
      harness.service.approve("not-a-session", INTENT),
    ).resolves.toBeNull();
    expect(harness.sessions.resolve).not.toHaveBeenCalled();
    expect(harness.store.create).not.toHaveBeenCalled();
  });

  it("fails closed when the Founder session is absent, malformed, or unavailable", async () => {
    const absent = createHarness({ resolve: async () => null });
    await expect(
      absent.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();

    const malformed = createHarness({
      resolve: async () => ({
        ...ACTIVE_SESSION,
        sessionId: "not-a-session-id",
      }),
    });
    await expect(
      malformed.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();

    const unavailable = createHarness({
      resolve: async () => {
        throw new Error("session store unavailable");
      },
    });
    await expect(
      unavailable.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();
  });

  it("revalidates the same Founder session after signing and before storing the approval", async () => {
    let calls = 0;
    const revoked = createHarness({
      resolve: async () => (++calls === 1 ? ACTIVE_SESSION : null),
    });
    await expect(
      revoked.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();
    expect(revoked.sessions.resolve).toHaveBeenCalledTimes(2);
    expect(revoked.store.create).not.toHaveBeenCalled();

    calls = 0;
    const replaced = createHarness({
      resolve: async () =>
        ++calls === 1
          ? ACTIVE_SESSION
          : { ...ACTIVE_SESSION, sessionId: "d".repeat(32) },
    });
    await expect(
      replaced.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();
    expect(replaced.store.create).not.toHaveBeenCalled();
  });

  it("rejects an invalid request digest input without invoking the signer or store", async () => {
    const harness = createHarness();
    const invalidIntent = {
      ...INTENT,
      changeSet: { runtimeId: undefined },
    } as unknown as FounderGovernanceApprovalIntent;

    await expect(
      harness.service.approve(SESSION_TOKEN, invalidIntent),
    ).resolves.toBeNull();
    expect(harness.signer.sign).not.toHaveBeenCalled();
    expect(harness.store.create).not.toHaveBeenCalled();
  });

  it("fails closed when the signer throws or returns a non-Ed25519 signature length", async () => {
    const throwing = createHarness({
      sign: async () => {
        throw new Error("signer unavailable");
      },
    });
    await expect(
      throwing.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();
    expect(throwing.store.create).not.toHaveBeenCalled();

    const malformed = createHarness({ sign: () => new Uint8Array(32) });
    await expect(
      malformed.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();
    expect(malformed.store.create).not.toHaveBeenCalled();
  });

  it("fails closed when the clock is invalid or the approval expires while signing", async () => {
    const invalidClock = createHarness({ now: () => Number.NaN });
    await expect(
      invalidClock.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();

    let clockReads = 0;
    const expiredDuringSigning = createHarness({
      now: () =>
        ++clockReads === 1
          ? NOW
          : NOW + FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS,
    });
    await expect(
      expiredDuringSigning.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();
    expect(expiredDuringSigning.store.create).not.toHaveBeenCalled();
  });

  it("fails closed when approval persistence reports a collision or throws", async () => {
    const collision = createHarness({ create: async () => false });
    await expect(
      collision.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();

    const unavailable = createHarness({
      create: async () => {
        throw new Error("approval store unavailable");
      },
    });
    await expect(
      unavailable.service.approve(SESSION_TOKEN, INTENT),
    ).resolves.toBeNull();
  });

  it("rejects an invalid server-owned policy revision or signing key ID at construction", () => {
    expect(
      () =>
        new FounderGovernanceApprovalService({
          sessions: { resolve: async () => ACTIVE_SESSION },
          store: { create: async () => true },
          signer: { keyId: "bad\nkey", sign: () => new Uint8Array(64) },
          policyRevision: POLICY_REVISION,
        }),
    ).toThrow(/signing key ID/u);

    expect(
      () =>
        new FounderGovernanceApprovalService({
          sessions: { resolve: async () => ACTIVE_SESSION },
          store: { create: async () => true },
          signer: {
            keyId: "founder-governance-key-01",
            sign: () => new Uint8Array(64),
          },
          policyRevision: " ",
        }),
    ).toThrow(/policy revision/u);
  });
});

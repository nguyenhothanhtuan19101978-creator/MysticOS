// @vitest-environment node
import { generateKeyPairSync, sign } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  createResearchApprovalSignatureMessage,
  parseResearchApprovalTrustStore,
  verifyResearchApprovalEnvelope,
} from "./research-approval-envelope.mjs";

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const publicKeyPem = publicKey
  .export({ type: "spki", format: "pem" })
  .toString();
const NOW = Date.parse("2026-06-15T12:00:00.000Z");
const SUBJECT_TYPE = "p4-preregistration";
const SUBJECT_DIGEST = "sha256:" + "a".repeat(64);
const SCOPE_DIGEST = "sha256:" + "b".repeat(64);
const OTHER_SCOPE_DIGEST = "sha256:" + "c".repeat(64);
const KEY_ID = "mnl-test-key-001";
const SIGNER_ID = "mnl-test-approver";

const BASE_PAYLOAD = {
  schemaVersion: 1,
  approvalId: "approval-2026-001",
  subjectType: SUBJECT_TYPE,
  subjectDigest: SUBJECT_DIGEST,
  scopeDigest: SCOPE_DIGEST,
  signerId: SIGNER_ID,
  signerRole: "p4-protocol-approver",
  keyId: KEY_ID,
  algorithm: "Ed25519",
  approvedAt: "2026-06-01T00:00:00.000Z",
  expiresAt: "2026-07-01T00:00:00.000Z",
};

function trustStore({
  status = "active",
  verifyUntil = null,
  roles = ["p4-protocol-approver"],
  subjectTypes = [SUBJECT_TYPE],
  scopeDigests = [SCOPE_DIGEST],
} = {}) {
  return JSON.stringify({
    schemaVersion: 1,
    keyring: {
      schemaVersion: 1,
      keys: [
        {
          keyId: KEY_ID,
          algorithm: "Ed25519",
          publicKeyPem,
          status,
          notBefore: "2026-01-01T00:00:00.000Z",
          notAfter: null,
          verifyUntil:
            status === "retired"
              ? (verifyUntil ?? "2026-12-31T00:00:00.000Z")
              : verifyUntil,
        },
      ],
    },
    principals: [
      {
        signerId: SIGNER_ID,
        keyId: KEY_ID,
        roles,
        subjectTypes,
        scopeDigests,
      },
    ],
  });
}

function signedApproval(payload = BASE_PAYLOAD) {
  return {
    ...payload,
    signature: sign(
      null,
      createResearchApprovalSignatureMessage(payload),
      privateKey,
    ).toString("base64"),
  };
}

function verify(
  envelope = signedApproval(),
  store = trustStore(),
  expected = {},
) {
  return verifyResearchApprovalEnvelope({
    envelope,
    trustStoreJson: store,
    expectedSubjectType: SUBJECT_TYPE,
    expectedSubjectDigest: SUBJECT_DIGEST,
    expectedScopeDigest: SCOPE_DIGEST,
    now: NOW,
    ...expected,
  });
}

describe("MNL signed research approval envelope", () => {
  it("verifies a valid Ed25519 approval against the exact trusted scope", () => {
    const result = verify();
    expect(result.trustStatus).toBe("SIGNED_RESEARCH_APPROVAL_VERIFIED");
    expect(result.signerId).toBe(SIGNER_ID);
    expect(result.signerRole).toBe("p4-protocol-approver");
    expect(result.subjectDigest).toBe(SUBJECT_DIGEST);
    expect(result.scopeDigest).toBe(SCOPE_DIGEST);
  });

  it("uses canonical object-key ordering for the signed payload", () => {
    const reordered = Object.fromEntries(
      Object.entries(BASE_PAYLOAD).reverse(),
    );
    const envelope = signedApproval(reordered);
    expect(verify(envelope).trustStatus).toBe(
      "SIGNED_RESEARCH_APPROVAL_VERIFIED",
    );
  });

  it("rejects a subject digest that differs from the independently expected evidence", () => {
    expect(() =>
      verify(signedApproval(), trustStore(), {
        expectedSubjectDigest: "sha256:" + "d".repeat(64),
      }),
    ).toThrow(/subject digest does not match/i);
  });

  it("rejects a scope digest that differs from the independently expected scope", () => {
    expect(() =>
      verify(signedApproval(), trustStore(), {
        expectedScopeDigest: OTHER_SCOPE_DIGEST,
      }),
    ).toThrow(/scope digest does not match/i);
  });

  it("rejects a valid signature for a scope absent from the trust grant", () => {
    const payload = { ...BASE_PAYLOAD, scopeDigest: OTHER_SCOPE_DIGEST };
    expect(() =>
      verify(signedApproval(payload), trustStore(), {
        expectedScopeDigest: OTHER_SCOPE_DIGEST,
      }),
    ).toThrow(/not authorized/i);
  });

  it("rejects a signer role not present in the trust grant", () => {
    const payload = { ...BASE_PAYLOAD, signerRole: "dataset-reviewer" };
    expect(() =>
      verify(
        signedApproval(payload),
        trustStore({ roles: ["dataset-reviewer-guest"] }),
      ),
    ).toThrow(/not authorized/i);
  });

  it("rejects a signer identity not bound to the trusted key", () => {
    const payload = { ...BASE_PAYLOAD, signerId: "different-approver" };
    expect(() => verify(signedApproval(payload))).toThrow(/not authorized/i);
  });

  it("rejects expired approvals", () => {
    const payload = {
      ...BASE_PAYLOAD,
      expiresAt: "2026-06-10T00:00:00.000Z",
    };
    expect(() => verify(signedApproval(payload))).toThrow(/has expired/i);
  });

  it("rejects approvals whose claimed approval time is in the future", () => {
    const payload = {
      ...BASE_PAYLOAD,
      approvedAt: "2026-06-20T00:00:00.000Z",
    };
    expect(() => verify(signedApproval(payload))).toThrow(/not yet effective/i);
  });

  it("rejects retired signing keys even within their release verification window", () => {
    expect(() =>
      verify(signedApproval(), trustStore({ status: "retired" })),
    ).toThrow(/require an active signing key/i);
  });

  it("rejects revoked signing keys", () => {
    expect(() =>
      verify(signedApproval(), trustStore({ status: "revoked" })),
    ).toThrow(/revoked/i);
  });

  it("rejects a tampered signature", () => {
    const envelope = {
      ...signedApproval(),
      signature: Buffer.alloc(64, 0x37).toString("base64"),
    };
    expect(() => verify(envelope)).toThrow(/signature verification failed/i);
  });

  it("rejects malformed signatures and unexpected envelope fields", () => {
    expect(() =>
      verify({
        ...signedApproval(),
        signature: "not-base64",
      }),
    ).toThrow(/signature encoding/i);

    expect(() =>
      verify({
        ...signedApproval(),
        trusted: true,
      }),
    ).toThrow(/unexpected fields/i);
  });

  it("rejects unknown trust-store fields and duplicate signer/key grants", () => {
    const unknown = JSON.parse(trustStore());
    unknown.unreviewed = true;
    expect(() =>
      parseResearchApprovalTrustStore(JSON.stringify(unknown)),
    ).toThrow(/unexpected fields/i);

    const duplicate = JSON.parse(trustStore());
    duplicate.principals.push(duplicate.principals[0]);
    expect(() =>
      parseResearchApprovalTrustStore(JSON.stringify(duplicate)),
    ).toThrow(/must be unique/i);
  });

  it("rejects key material outside its validity period", () => {
    const store = JSON.parse(trustStore());
    store.keyring.keys[0].notAfter = "2026-06-01T00:00:00.000Z";
    expect(() => verify(signedApproval(), JSON.stringify(store))).toThrow(
      /outside its validity period/i,
    );
  });
});

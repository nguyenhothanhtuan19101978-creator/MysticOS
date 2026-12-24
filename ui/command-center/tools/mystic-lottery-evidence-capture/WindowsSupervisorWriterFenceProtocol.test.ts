import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { describe, expect, it } from "vitest";

import {
  serializeWindowsSupervisorWriterFenceAttestation,
  sha256WindowsSupervisorWriterFenceRequest,
  verifyWindowsSupervisorWriterFenceResponse,
  type WindowsSupervisorWriterFenceAttestationPayload,
  type WindowsSupervisorWriterFenceRequest,
  type WindowsSupervisorWriterFenceTrustedAuthority,
} from "./WindowsSupervisorWriterFenceProtocol.js";

function digest(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function fixture() {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const publicKeyPem = publicKey
    .export({ type: "spki", format: "pem" })
    .toString();
  const authority: WindowsSupervisorWriterFenceTrustedAuthority = {
    authorityId: "m1-host-supervisor",
    keyId: "m1-supervisor-ed25519-v1",
    publicKeyPem,
    publicKeySha256: createHash("sha256")
      .update(publicKey.export({ type: "spki", format: "der" }))
      .digest("hex"),
  };
  const request: WindowsSupervisorWriterFenceRequest = {
    protocolId: "mysticos.windows-writer-fencing",
    protocolVersion: 1,
    requestId: "fence-request-001",
    coordinator: {
      databaseId: "m1-coordinator-db-001",
      freezeId: "freeze-001",
      freezeEpoch: 4,
      mode: "FREEZING",
      participantManifestSha256: digest("participant-manifest-v3"),
      leaseInventorySha256: digest("active-lease-inventory"),
      activeLeaseCount: 0,
    },
    oldOwner: {
      hostId: "M1",
      bootSessionId: "boot-2026-12-24",
      pid: 8120,
      processCreationFileTime: "133801632000000000",
      processInstanceId: "old-coordinator-instance",
      serviceIdentity: "NT SERVICE\\MysticOSCoordinator",
      launchGeneration: 7,
    },
    newOwner: {
      hostId: "M1",
      bootSessionId: "boot-2026-12-24",
      processInstanceId: "new-coordinator-instance",
      challenge: "A".repeat(43),
    },
    delegatedWriterScopeIds: ["ultraviewer.service", "scheduled-task.external"],
    delegatedWriterInventorySha256: digest("delegated-writer-inventory"),
    protectedStoreIdentitySha256: digest("protected-store-identity"),
  };

  function signedPayload(
    overrides: Partial<WindowsSupervisorWriterFenceAttestationPayload> = {},
  ): WindowsSupervisorWriterFenceAttestationPayload {
    const payload: WindowsSupervisorWriterFenceAttestationPayload = {
      protocolId: "mysticos.windows-writer-fencing",
      protocolVersion: 1,
      authorityId: authority.authorityId,
      keyId: authority.keyId,
      attestationId: "fence-attestation-001",
      decision: "FENCED_COMPLETE",
      request,
      requestSha256: sha256WindowsSupervisorWriterFenceRequest(request),
      supervisor: { hostId: "M1", bootSessionId: "boot-2026-12-24" },
      job: {
        objectId: "mysticos-job-001",
        launchGeneration: 7,
        closedLaunchGateGeneration: 8,
        containmentPolicySha256: digest("job-policy"),
        admittedProcessInventorySha256: digest("admitted-processes"),
        terminatedProcessInventorySha256: digest("terminated-processes"),
      },
      delegatedWriters: {
        inventorySha256: request.delegatedWriterInventorySha256,
        results: [
          { scopeId: "scheduled-task.external", decision: "FENCED" },
          { scopeId: "ultraviewer.service", decision: "FENCED" },
        ],
      },
      termination: {
        requestedAt: "2026-12-24T10:00:00.000Z",
        observedAt: "2026-12-24T10:00:01.000Z",
      },
      evidence: {
        reference: "m1-evidence://fencing/001",
        sha256: digest("fencing-evidence-bundle"),
      },
      ...overrides,
    };
    return payload;
  }

  function response(payload = signedPayload()) {
    return {
      decision: "FENCED_COMPLETE" as const,
      attestation: {
        payload,
        signatureBase64: sign(
          null,
          Buffer.from(
            serializeWindowsSupervisorWriterFenceAttestation(payload),
            "utf8",
          ),
          privateKey,
        ).toString("base64"),
      },
    };
  }

  return { authority, request, signedPayload, response };
}

describe("WindowsSupervisorWriterFenceProtocol", () => {
  it("verifies an Ed25519 attestation bound to the exact freeze, owner, challenge and writer inventory", () => {
    const f = fixture();
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: f.request,
      response: f.response(),
      trustedAuthorities: [f.authority],
    });

    expect(result).toMatchObject({
      valid: true,
      decision: "FENCED_COMPLETE",
    });
  });

  it("rejects a replay against a different coordinator challenge", () => {
    const f = fixture();
    const replayedRequest: WindowsSupervisorWriterFenceRequest = {
      ...f.request,
      newOwner: {
        ...f.request.newOwner,
        challenge: "B".repeat(43),
      },
    };
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: replayedRequest,
      response: f.response(),
      trustedAuthorities: [f.authority],
    });

    expect(result).toMatchObject({
      valid: false,
      decision: "FENCING_INCOMPLETE",
      reasonCode: "request_binding_mismatch",
    });
  });

  it("rejects a modified evidence digest after signing", () => {
    const f = fixture();
    const signed = f.response();
    const tampered = {
      ...signed,
      attestation: {
        ...signed.attestation,
        payload: {
          ...signed.attestation.payload,
          evidence: {
            ...signed.attestation.payload.evidence,
            sha256: "f".repeat(64),
          },
        },
      },
    };
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: f.request,
      response: tampered,
      trustedAuthorities: [f.authority],
    });

    expect(result).toMatchObject({
      valid: false,
      decision: "FENCING_INCOMPLETE",
      reasonCode: "signature_invalid",
    });
  });

  it("rejects a delegated-writer inventory that omits a required scope", () => {
    const f = fixture();
    const payload = f.signedPayload({
      delegatedWriters: {
        inventorySha256: f.request.delegatedWriterInventorySha256,
        results: [{ scopeId: "ultraviewer.service", decision: "FENCED" }],
      },
    });
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: f.request,
      response: f.response(payload),
      trustedAuthorities: [f.authority],
    });

    expect(result).toMatchObject({
      valid: false,
      decision: "FENCING_INCOMPLETE",
      reasonCode: "attestation_validation_failed",
    });
  });

  it("rejects a request digest that does not match the signed request", () => {
    const f = fixture();
    const payload = f.signedPayload({ requestSha256: "e".repeat(64) });
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: f.request,
      response: f.response(payload),
      trustedAuthorities: [f.authority],
    });

    expect(result).toMatchObject({
      valid: false,
      decision: "FENCING_INCOMPLETE",
      reasonCode: "request_digest_mismatch",
    });
  });

  it("rejects an untrusted authority even when its signature is cryptographically valid", () => {
    const f = fixture();
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: f.request,
      response: f.response(),
      trustedAuthorities: [],
    });

    expect(result).toMatchObject({
      valid: false,
      decision: "FENCING_INCOMPLETE",
      reasonCode: "authority_not_trusted",
    });
  });

  it("treats an explicit fencing refusal as incomplete and never as a signed success", () => {
    const f = fixture();
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: f.request,
      response: {
        decision: "FENCING_INCOMPLETE",
        reasonCode: "unknown_delegated_writer",
      },
      trustedAuthorities: [f.authority],
    });

    expect(result).toMatchObject({
      valid: false,
      decision: "FENCING_INCOMPLETE",
      reasonCode: "unknown_delegated_writer",
    });
  });

  it("rejects a fence request that still reports active operation leases", () => {
    const f = fixture();
    const activeLeaseRequest: WindowsSupervisorWriterFenceRequest = {
      ...f.request,
      coordinator: { ...f.request.coordinator, activeLeaseCount: 1 },
    };
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: activeLeaseRequest,
      response: f.response(),
      trustedAuthorities: [f.authority],
    });

    expect(result).toMatchObject({
      valid: false,
      decision: "FENCING_INCOMPLETE",
      reasonCode: "attestation_validation_failed",
    });
  });

  it("rejects a trusted key whose configured fingerprint does not match the key material", () => {
    const f = fixture();
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: f.request,
      response: f.response(),
      trustedAuthorities: [{ ...f.authority, publicKeySha256: "0".repeat(64) }],
    });

    expect(result).toMatchObject({
      valid: false,
      decision: "FENCING_INCOMPLETE",
      reasonCode: "authority_fingerprint_mismatch",
    });
  });

  it("rejects non-canonical or invalid process-incarnation input", () => {
    const f = fixture();
    const invalidRequest: WindowsSupervisorWriterFenceRequest = {
      ...f.request,
      oldOwner: { ...f.request.oldOwner, processCreationFileTime: "0" },
    };
    const result = verifyWindowsSupervisorWriterFenceResponse({
      expectedRequest: invalidRequest,
      response: f.response(),
      trustedAuthorities: [f.authority],
    });

    expect(result).toMatchObject({
      valid: false,
      decision: "FENCING_INCOMPLETE",
      reasonCode: "attestation_validation_failed",
    });
  });
});

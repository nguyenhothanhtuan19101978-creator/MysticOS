import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildBootstrapEnrollmentRequest, buildPairEnrollmentRequest } from "./enrollmentProof";
import {
  EnrollmentTransportError,
  SharedNotesEnrollmentTransportClient,
  type EnrollmentResponseVerificationContext,
  type EnrollmentTransportOptions,
  type VerifiedHubEnrollmentResponse
} from "./enrollmentTransportClient";

const requestId = "11111111-1111-4111-8111-111111111111";
const deviceId = "22222222-2222-4222-8222-222222222222";
const workspaceId = "33333333-3333-4333-8333-333333333333";
const signingKeyId = "44444444-4444-4444-8444-444444444444";
const ecdhKeyId = "55555555-5555-4555-8555-555555555555";
const publicJwk: JsonWebKey = {
  kty: "EC", crv: "P-256", x: "axfR8uEsQkf4vOblY6RA8ncDfYEt6zOg9KE5RdiYwpY", y: "T-NC4v4af5uO5-tKfA-eFivOM1drMV7Oy7ZAaDe_UfU",
  ext: true, key_ops: ["verify"]
};
const ecdhJwk: JsonWebKey = {
  kty: "EC", crv: "P-256", x: "fPJ7GI0DT36KUjgDBLUaw8CJaeJ38hs1pgtI_EdmmXg", y: "B3dVENuO0EApPZrGn3Qw27p9reY86YIpngS3nSJ4c9E",
  ext: true, key_ops: []
};

function setup(overrides: Partial<EnrollmentTransportOptions> = {}) {
  const calls: Array<{ url: URL; init: RequestInit }> = [];
  const record = {
    id: `enrollment-request:${requestId}`, requestId, requestHash: "", kind: "pair",
    state: "prepared", localDeviceId: "66666666-6666-4666-8666-666666666666",
    signingKeyId, ecdhKeyId, hubDeviceId: null, workspaceId: null
  };
  let persistedRecord: typeof record | null = null;
  const requests = {
    get: vi.fn(async () => persistedRecord ? { ...persistedRecord } : null),
    prepare: vi.fn(async (input: { requestHash: string }) => {
      persistedRecord = { ...record, requestHash: input.requestHash };
      return { ...persistedRecord };
    }),
    assertExactRetry: vi.fn(async (_id: string, hash: string) => ({
      ...(persistedRecord ?? record), requestHash: hash
    })),
    markOutcomeUnknown: vi.fn(async () => {
      if (persistedRecord) persistedRecord = { ...persistedRecord, state: "outcome-unknown" };
      return { ...(persistedRecord ?? record), state: "outcome-unknown" };
    }),
    recordPending: vi.fn(async (_id: string, _hash: string, hubDeviceId: string, workspaceId: string) => {
      if (persistedRecord) {
        persistedRecord = { ...persistedRecord, state: "pending", hubDeviceId, workspaceId };
      }
      return { ...(persistedRecord ?? record), state: "pending", hubDeviceId, workspaceId };
    })
  };
  const identity = {
    localDeviceId: "66666666-6666-4666-8666-666666666666",
    signingKeyId, ecdhKeyId, enrollmentState: "unpaired",
    hubDeviceId: null, workspaceId: null
  };
  const deviceKeys = {
    getOrCreateLocalIdentity: vi.fn(async () => identity),
    getSigningKey: vi.fn(async () => ({ keyId: signingKeyId, publicJwk })),
    getEcdhKey: vi.fn(async () => ({ keyId: ecdhKeyId, publicJwk: ecdhJwk })),
    sign: vi.fn(async () => new Uint8Array(64).fill(7))
  };
  const verified: VerifiedHubEnrollmentResponse = {
    schemaVersion: 1, requestId, requestHash: "", status: "pending",
    deviceId, workspaceId, signingKeyId, ecdhKeyId
  };
  const verifyResponse = vi.fn(async (_raw: unknown, context: EnrollmentResponseVerificationContext) => ({
    ...verified, requestHash: context.requestHash
  }));
  const fetcher = vi.fn(async (url: URL, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ signed: "hub-response" }), {
      status: 202, headers: { "content-type": "application/json" }
    });
  });
  const coordinator = { acceptApprovalReceipt: vi.fn(async () => ({ ...identity, enrollmentState: "approved" })) };
  const client = new SharedNotesEnrollmentTransportClient({
    hubOrigin: "https://sync.example.invalid",
    deviceKeys: deviceKeys as never,
    requests: requests as never,
    verifyResponse,
    coordinator: coordinator as never,
    fetcher: fetcher as typeof fetch,
    timeoutMs: 1_000,
    ...overrides
  });
  return { client, calls, requests, deviceKeys, verifyResponse, fetcher, coordinator };
}

describe("SharedNotesEnrollmentTransportClient", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("persists canonical request identity before HTTPS pair send and records only verified pending response", async () => {
    const h = setup();
    const result = await h.client.submitPair({
      pairingRequestId: requestId,
      pairingSessionId: "77777777-7777-4777-8777-777777777777",
      pairingNonce: "Q".repeat(43),
      pairingCode: "Y".repeat(43),
      deviceLabel: "Machine 2"
    });
    expect(h.requests.prepare).toHaveBeenCalledOnce();
    expect(h.requests.assertExactRetry).toHaveBeenCalledOnce();
    expect(h.fetcher).toHaveBeenCalledOnce();
    expect(h.calls[0].url.href).toBe("https://sync.example.invalid/v1/devices/pair");
    expect(h.calls[0].init.redirect).toBe("error");
    expect(h.calls[0].init.credentials).toBe("omit");
    expect(h.calls[0].init.cache).toBe("no-store");
    expect(h.requests.recordPending).toHaveBeenCalledWith(requestId, expect.any(String), deviceId, workspaceId);
    expect(result.status).toBe("pending");
    const body = new TextDecoder().decode(h.calls[0].init.body as ArrayBuffer);
    expect(body).toContain("Y".repeat(43));
  });

  it("does not mutate local identity when Hub response verification fails", async () => {
    const h = setup({ verifyResponse: vi.fn(async () => { throw new Error("bad signature"); }) });
    await expect(h.client.submitPair({
      pairingRequestId: requestId, pairingSessionId: "77777777-7777-4777-8777-777777777777",
      pairingNonce: "Q".repeat(43), pairingCode: "Y".repeat(43), deviceLabel: "Machine 2"
    })).rejects.toThrow("could not be authenticated");
    expect(h.requests.recordPending).not.toHaveBeenCalled();
    expect(h.requests.markOutcomeUnknown).toHaveBeenCalledOnce();
  });

  it("marks a lost network outcome unknown without changing the request ID", async () => {
    const h = setup({ fetcher: vi.fn(async () => { throw new TypeError("network down"); }) });
    await expect(h.client.submitPair({
      pairingRequestId: requestId, pairingSessionId: "77777777-7777-4777-8777-777777777777",
      pairingNonce: "Q".repeat(43), pairingCode: "Y".repeat(43), deviceLabel: "Machine 2"
    })).rejects.toThrow("outcome is unknown");
    expect(h.requests.markOutcomeUnknown).toHaveBeenCalledWith(requestId, expect.any(String));
    expect(h.requests.recordPending).not.toHaveBeenCalled();
  });

  it("does not infer a terminal local state from an unsigned 4xx response", async () => {
    const h = setup({
      fetcher: vi.fn(async () => new Response("denied", { status: 403, headers: { "content-type": "text/plain" } }))
    });
    await expect(h.client.submitPair({
      pairingRequestId: requestId, pairingSessionId: "77777777-7777-4777-8777-777777777777",
      pairingNonce: "Q".repeat(43), pairingCode: "Y".repeat(43), deviceLabel: "Machine 2"
    })).rejects.toMatchObject({ status: 403 });
    expect(h.requests.markOutcomeUnknown).not.toHaveBeenCalled();
    expect(h.requests.recordPending).not.toHaveBeenCalled();
  });

  it("requires signed approval receipt coordination for bootstrap before returning approved", async () => {
    const h = setup({
      verifyResponse: vi.fn(async (_raw: unknown, context: EnrollmentResponseVerificationContext) => ({
        schemaVersion: 1 as const, requestId, requestHash: context.requestHash,
        status: "approved" as const, deviceId, workspaceId, signingKeyId, ecdhKeyId,
        approvalReceipt: { signed: true }
      }))
    });
    const result = await h.client.submitBootstrap({
      requestId, bootstrapCode: "U".repeat(43), deviceLabel: "Machine 1"
    });
    expect(h.calls[0].url.pathname).toBe("/v1/workspaces/bootstrap");
    expect(h.requests.recordPending).toHaveBeenCalledOnce();
    expect(h.coordinator.acceptApprovalReceipt).toHaveBeenCalledWith({ signed: true });
    expect(result.status).toBe("approved");
  });

  it("rejects non-HTTPS origins before any network call", () => {
    expect(() => setup({ hubOrigin: "http://sync.example.invalid" })).toThrow(EnrollmentTransportError);
  });

  it("allows bootstrap recovery only for the exact matching pending request", async () => {
    const h = setup();
    h.deviceKeys.getOrCreateLocalIdentity.mockResolvedValue({
      localDeviceId: "66666666-6666-4666-8666-666666666666",
      signingKeyId, ecdhKeyId, enrollmentState: "pending",
      hubDeviceId: deviceId, workspaceId
    } as never);
    const expected = await buildBootstrapEnrollmentRequest({
      requestId, bootstrapCode: "U".repeat(43), deviceLabel: "Machine 1",
      signingKeyId, signingPublicJwk: publicJwk, ecdhKeyId, ecdhPublicJwk: ecdhJwk,
      sign: async () => new Uint8Array(64).fill(7)
    });
    h.requests.get.mockResolvedValue({
      id: `enrollment-request:${requestId}`, requestId, requestHash: expected.requestHash,
      kind: "bootstrap", state: "pending",
      localDeviceId: "66666666-6666-4666-8666-666666666666",
      signingKeyId, ecdhKeyId, hubDeviceId: deviceId, workspaceId
    } as never);
    h.fetcher.mockRejectedValue(new TypeError("network down"));
    await expect(h.client.submitBootstrap({
      requestId, bootstrapCode: "U".repeat(43), deviceLabel: "Machine 1"
    })).rejects.toThrow("outcome is unknown");
    expect(h.requests.prepare).not.toHaveBeenCalled();
    expect(h.requests.markOutcomeUnknown).not.toHaveBeenCalled();
  });

  it("replays a bootstrap receipt after a crash without downgrading an already-approved identity", async () => {
    const h = setup({
      verifyResponse: vi.fn(async (_raw: unknown, context: EnrollmentResponseVerificationContext) => ({
        schemaVersion: 1 as const, requestId, requestHash: context.requestHash,
        status: "approved" as const, deviceId, workspaceId, signingKeyId, ecdhKeyId,
        approvalReceipt: { signed: true }
      }))
    });
    h.deviceKeys.getOrCreateLocalIdentity.mockResolvedValue({
      localDeviceId: "66666666-6666-4666-8666-666666666666",
      signingKeyId, ecdhKeyId, enrollmentState: "approved",
      hubDeviceId: deviceId, workspaceId
    } as never);
    const expected = await buildBootstrapEnrollmentRequest({
      requestId, bootstrapCode: "U".repeat(43), deviceLabel: "Machine 1",
      signingKeyId, signingPublicJwk: publicJwk, ecdhKeyId, ecdhPublicJwk: ecdhJwk,
      sign: async () => new Uint8Array(64).fill(7)
    });
    h.requests.get.mockResolvedValue({
      id: `enrollment-request:${requestId}`, requestId, requestHash: expected.requestHash,
      kind: "bootstrap", state: "pending",
      localDeviceId: "66666666-6666-4666-8666-666666666666",
      signingKeyId, ecdhKeyId, hubDeviceId: deviceId, workspaceId
    } as never);
    const result = await h.client.submitBootstrap({
      requestId, bootstrapCode: "U".repeat(43), deviceLabel: "Machine 1"
    });
    expect(result.status).toBe("approved");
    expect(h.requests.recordPending).not.toHaveBeenCalled();
    expect(h.coordinator.acceptApprovalReceipt).toHaveBeenCalledOnce();
  });

  it("does not downgrade a previously pending request when a retry loses its response", async () => {
    const h = setup();
    const expected = await buildPairEnrollmentRequest({
      pairingRequestId: requestId,
      pairingSessionId: "77777777-7777-4777-8777-777777777777",
      pairingNonce: "Q".repeat(43), pairingCode: "Y".repeat(43), deviceLabel: "Machine 2",
      signingKeyId, signingPublicJwk: publicJwk, ecdhKeyId, ecdhPublicJwk: ecdhJwk,
      sign: async () => new Uint8Array(64).fill(7)
    });
    h.requests.get.mockResolvedValue({
      id: `enrollment-request:${requestId}`, requestId, requestHash: expected.requestHash,
      kind: "pair", state: "pending", localDeviceId: "66666666-6666-4666-8666-666666666666",
      signingKeyId, ecdhKeyId, hubDeviceId: deviceId, workspaceId
    } as never);
    h.fetcher.mockRejectedValue(new TypeError("network down"));
    await expect(h.client.submitPair({
      pairingRequestId: requestId, pairingSessionId: "77777777-7777-4777-8777-777777777777",
      pairingNonce: "Q".repeat(43), pairingCode: "Y".repeat(43), deviceLabel: "Machine 2"
    })).rejects.toThrow();
    expect(h.requests.markOutcomeUnknown).not.toHaveBeenCalled();
  });
});

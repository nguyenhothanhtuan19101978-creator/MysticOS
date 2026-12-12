import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { LotterySourceEvidenceRecord } from "../../contracts/LotterySourceEvidenceContracts";
import type { LotterySourceRegistryEntry } from "../../contracts/LotterySourceRegistryContracts";
import type { XosombCaptureAuthorization } from "../../contracts/XosombCaptureAuthorizationContracts";
import type {
    XosombCaptureHttpResponse,
    XosombCaptureImmutableStore,
    XosombCaptureTransport
} from "../../contracts/XosombCaptureExecutionContracts";
import { validateLotteryEvidenceCaptureResolvedAddresses } from "../../../../../tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureNetworkPolicy";
import { createXosombAuthorizedCaptureRequest } from "./createXosombAuthorizedCaptureRequest";
import { XosombCaptureExecutionAdapter } from "./XosombCaptureExecutionAdapter";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "../../../../../tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureAttemptLedgerTestSupport.js";

const coordinatorDirectory = mkdtempSync(join(tmpdir(), "xosomb-adapter-scope-"));
const coordinatorHost = openLotteryEvidenceCaptureAttemptLedgerTestHost(coordinatorDirectory);
const dependency = coordinatorHost.dependency;
afterAll(() => {
  coordinatorHost.close();
  rmSync(coordinatorDirectory, { recursive: true, force: true });
});

const permissionHash = "sha256:" + "b".repeat(64);
const evidence: LotterySourceEvidenceRecord = {
    schemaVersion: 1,
    sourceId: "xosomb-candidate",
    sourceRecordId: "permission-snapshot-01",
    sourceVersion: "1",
    publisherId: "northern-council",
    authority: "official_regional_council",
    title: "Synthetic written permission evidence",
    sourceUrl: "https://xosomb.com.vn/legal/permission",
    contentHash: permissionHash,
    retrievedAt: "2026-12-01T10:00:00+07:00",
    mediaType: "application/pdf",
    language: "vi"
};
const registry: LotterySourceRegistryEntry = {
    schemaVersion: 1,
    sourceId: "xosomb-candidate",
    publisherId: "northern-council",
    authority: "official_regional_council",
    sourceFamily: "official_regional",
    canonicalUrl: "https://xosomb.com.vn/",
    upstreamSourceIds: [],
    independenceGroupId: "northern-council-origin",
    supportedRegions: ["north"],
    supportedStationIds: [],
    accessPolicy: "public",
    reviewStatus: "approved",
    effectiveFrom: "2026-01-01",
    reviewEvidence: [{ sourceId: evidence.sourceId, sourceRecordId: evidence.sourceRecordId, contentHash: evidence.contentHash }]
};
const authorization: XosombCaptureAuthorization = {
    schemaVersion: 1,
    authorizationId: "xosomb-permission-v1",
    sourceId: "xosomb-candidate",
    publisherId: "northern-council",
    canonicalOrigin: "https://xosomb.com.vn",
    allowedPathPrefixes: ["/results/xsmb"],
    allowedMethods: ["GET"],
    allowedMediaTypes: ["text/html"],
    purpose: "draw_result",
    permissionBasis: "written_permission",
    status: "approved",
    effectiveFrom: "2026-12-01",
    reviewedAt: "2026-12-02T09:00:00+07:00",
    reviewerId: "governance-reviewer",
    permissionEvidence: {
        sourceId: evidence.sourceId,
        sourceRecordId: evidence.sourceRecordId,
        contentHash: evidence.contentHash
    }
};
const asOfDate = "2026-12-03";
const bytes = new TextEncoder().encode("<html><h1>Synthetic XSMB</h1></html>");
const sourceUrl = "https://xosomb.com.vn/results/xsmb/2026-12-02";

function makeRequest() {
    const result = createXosombAuthorizedCaptureRequest({
        authorization,
        sourceRegistryEntries: [registry],
        sourceEvidenceRecords: [evidence],
        requestId: "xosomb-xsmb-2026-12-02",
        requestedBy: "research-operator",
        requestedAt: "2026-12-03T09:00:00+07:00",
        drawDate: "2026-12-02",
        requestedPath: "/results/xsmb/2026-12-02"
    });
    if (!result.valid) throw new Error("Synthetic request fixture invalid: " + result.issues.map(item => item.code).join(", "));
    return result.value;
}

function response(overrides: Partial<XosombCaptureHttpResponse> = {}): XosombCaptureHttpResponse {
    return {
        status: 200,
        body: bytes,
        headers: { "content-type": "text/html; charset=utf-8", "content-length": String(bytes.byteLength) },
        redirectChain: [],
        finalUrl: sourceUrl,
        transportTrace: [{
            url: sourceUrl,
            resolvedAddresses: ["1.1.1.1"],
            connectedAddress: "1.1.1.1"
        }],
        ...overrides
    };
}

function createHarness(overrides: {
    response?: XosombCaptureHttpResponse;
    authorization?: unknown;
    sourceRegistryEntries?: readonly LotterySourceRegistryEntry[];
    sourceEvidenceRecords?: readonly LotterySourceEvidenceRecord[];
    maxResponseBytes?: number;
    maxRedirects?: number;
    store?: XosombCaptureImmutableStore;
    transport?: XosombCaptureTransport;
} = {}) {
    const capture = vi.fn(async () => overrides.response ?? response());
    const putIfAbsent = vi.fn(async (input: { key: string }) => ({ storageKey: input.key }));
    const transport = overrides.transport ?? { capture };
    const store = overrides.store ?? { putIfAbsent };
    const adapter = new XosombCaptureExecutionAdapter({
        dependency,
        transport,
        store,
        maxResponseBytes: overrides.maxResponseBytes ?? 1024,
        maxRedirects: overrides.maxRedirects ?? 5,
        timeoutMs: 5_000,
        validateResolvedAddresses: addresses => validateLotteryEvidenceCaptureResolvedAddresses(addresses).valid,
        workerVersion: "xosomb-capture-adapter-test-1",
        policyVersion: "xosomb-capture-policy-test-1",
        now: () => new Date("2026-12-03T02:00:00.000Z")
    });
    const input = {
        request: makeRequest(),
        captureId: "xosomb-capture-test-001",
        authorization: overrides.authorization ?? authorization,
        sourceRegistryEntries: overrides.sourceRegistryEntries ?? [registry],
        sourceEvidenceRecords: overrides.sourceEvidenceRecords ?? [evidence],
        asOfDate
    };
    const execute = (value: typeof input) => dependency.coordinator.runOperation("xosomb.capture", () => dependency.coordinator.runParticipant("capture.xosomb.direct", () => adapter.execute(value)));
    return { adapter, input, capture, putIfAbsent, execute };
}

describe("XosombCaptureExecutionAdapter", () => {
    it("rejects standalone execution before transport or immutable publication", async () => {
        const harness = createHarness();
        await expect(harness.adapter.execute(harness.input)).rejects.toMatchObject({
            code: "XOSOMB_EXECUTION_SCOPE_REQUIRED"
        });
        expect(harness.capture).not.toHaveBeenCalled();
        expect(harness.putIfAbsent).not.toHaveBeenCalled();
    });

    it("reuses the Worker lease through transport and nested object publication", async () => {
        let transportLeaseId: string | undefined;
        let publicationLeaseId: string | undefined;
        const runParticipant = vi.spyOn(dependency.coordinator, "runParticipant");
        const transport: XosombCaptureTransport = {
            capture: vi.fn(async () => {
                transportLeaseId = dependency.coordinator.getCurrentOperationSnapshot()?.leaseId;
                return response();
            })
        };
        const store: XosombCaptureImmutableStore = {
            putIfAbsent: vi.fn(async ({ key }) => {
                publicationLeaseId = dependency.coordinator.getCurrentOperationSnapshot()?.leaseId;
                return { storageKey: key };
            })
        };
        const harness = createHarness({ transport, store });
        await harness.execute(harness.input);
        expect(transportLeaseId).toBeDefined();
        expect(publicationLeaseId).toBe(transportLeaseId);
        expect(runParticipant).toHaveBeenCalledWith("object.publish", expect.any(Function));
    });

    it("stores exact response bytes by SHA-256 and returns a pending manifest bound to authorization", async () => {
        const harness = createHarness();
        const result = await harness.execute(harness.input);
        const digest = createHash("sha256").update(bytes).digest("hex");
        expect(result.storageKey).toBe("sha256/" + digest.slice(0, 2) + "/" + digest);
        expect(result.manifest.contentHash).toBe("sha256:" + digest);
        expect(result.manifest.sourceRecordId).toBe("sha256-" + digest);
        expect(result.manifest.contentLengthBytes).toBe(bytes.byteLength);
        expect(result.manifest.reviewStatus).toBe("pending_review");
        expect(result.manifest.authorizationBinding.authorizationId).toBe(authorization.authorizationId);
        expect(result.manifest.xosombDrawResultContext).toEqual({
            captureKind: "draw_result",
            lotteryTypeId: "xsmb",
            drawDate: "2026-12-02",
            parserId: "xosomb-northern-xsmb-html",
            parserVersion: "1"
        });
        expect(harness.putIfAbsent).toHaveBeenCalledWith(expect.objectContaining({
            key: result.storageKey,
            contentHash: "sha256:" + digest,
            bytes: expect.any(Uint8Array),
            manifest: result.manifest
        }));
        expect(harness.capture).toHaveBeenCalledOnce();
    });

    it("supplies the transport with an exact-origin policy and an authorization callback", async () => {
        const transport: XosombCaptureTransport = {
            capture: vi.fn(async (_request, policy) => {
                expect(Object.isFrozen(_request)).toBe(true);
                expect(Object.isFrozen(_request.authorizationBinding)).toBe(true);
                expect(Object.isFrozen(_request.authorizationBinding.permissionEvidence)).toBe(true);
                expect(Reflect.set(_request, "publisherId", "attacker")).toBe(false);
                expect(policy.allowedOrigin).toBe("https://xosomb.com.vn");
                expect(policy.maxRedirects).toBe(5);
                expect(policy.authorizeRedirect(sourceUrl)).toBe(true);
                expect(policy.authorizeRedirect("https://xosomb.com.vn/legal/terms")).toBe(false);
                expect(policy.authorizeRedirect("https://attacker.example/results/xsmb")).toBe(false);
                expect(policy.validateResolvedAddresses(["8.8.8.8"])).toBe(true);
                expect(policy.validateResolvedAddresses(["127.0.0.1"])).toBe(false);
                expect(policy.validateResolvedAddresses(["8.8.8.8", "10.0.0.1"])).toBe(false);
                return response();
            })
        };
        const harness = createHarness({ transport });
        await harness.execute(harness.input);
        expect(transport.capture).toHaveBeenCalledOnce();
    });

    it("rejects a backdated request that would otherwise reuse an expired authorization period", async () => {
        const expiredAuthorization = { ...authorization, effectiveTo: "2026-12-02" };
        const requestResult = createXosombAuthorizedCaptureRequest({
            authorization: expiredAuthorization,
            sourceRegistryEntries: [registry],
            sourceEvidenceRecords: [evidence],
            requestId: "xosomb-xsmb-backdated-2026-12-02",
            requestedBy: "research-operator",
            requestedAt: "2026-12-02T09:00:00+07:00",
            drawDate: "2026-12-02",
            requestedPath: "/results/xsmb/2026-12-02"
        });
        if (!requestResult.valid) throw new Error("Backdated request fixture invalid: " + requestResult.issues.map(item => item.code).join(", "));
        const harness = createHarness({ authorization: expiredAuthorization });
        await expect(harness.execute({
            ...harness.input,
            request: requestResult.value,
            asOfDate: "2026-12-02"
        })).rejects.toMatchObject({ code: "XOSOMB_CAPTURE_DATE_NOT_CURRENT" });
        expect(harness.capture).not.toHaveBeenCalled();
        expect(harness.putIfAbsent).not.toHaveBeenCalled();
    });

    it("rejects pending authorization before invoking transport or storage", async () => {
        const harness = createHarness({ authorization: { ...authorization, status: "pending_review" } });
        await expect(harness.execute(harness.input)).rejects.toMatchObject({
            code: "XOSOMB_CAPTURE_REQUEST_REJECTED"
        });
        expect(harness.capture).not.toHaveBeenCalled();
        expect(harness.putIfAbsent).not.toHaveBeenCalled();
    });

    it("rejects redirects outside the approved path before storage", async () => {
        const harness = createHarness({
            response: response({
                redirectChain: ["https://xosomb.com.vn/legal/terms"],
                finalUrl: "https://xosomb.com.vn/legal/terms"
            })
        });
        await expect(harness.execute(harness.input)).rejects.toMatchObject({
            code: "XOSOMB_REDIRECT_NOT_AUTHORIZED"
        });
        expect(harness.putIfAbsent).not.toHaveBeenCalled();
    });

    it("rejects cross-origin redirects and final URLs", async () => {
        const redirect = createHarness({
            response: response({
                redirectChain: ["https://attacker.example/results/xsmb"],
                finalUrl: "https://attacker.example/results/xsmb"
            })
        });
        await expect(redirect.execute(redirect.input)).rejects.toMatchObject({
            code: "XOSOMB_REDIRECT_NOT_AUTHORIZED"
        });

        const final = createHarness({
            response: response({ finalUrl: "https://attacker.example/results/xsmb" })
        });
        await expect(final.execute(final.input)).rejects.toMatchObject({
            code: "XOSOMB_FINAL_URL_NOT_AUTHORIZED"
        });
    });

    it("rejects duplicate redirect destinations and redirect-chain mismatches", async () => {
        const duplicate = createHarness({
            response: response({
                redirectChain: [sourceUrl],
                finalUrl: sourceUrl
            })
        });
        await expect(duplicate.execute(duplicate.input)).rejects.toMatchObject({
            code: "XOSOMB_REDIRECT_NOT_AUTHORIZED"
        });

        const mismatch = createHarness({
            response: response({
                redirectChain: ["https://xosomb.com.vn/results/xsmb/redirected"],
                finalUrl: sourceUrl
            })
        });
        await expect(mismatch.execute(mismatch.input)).rejects.toMatchObject({
            code: "XOSOMB_FINAL_URL_CHAIN_MISMATCH"
        });
    });

    it("requires a complete per-hop DNS and connected-address receipt", async () => {
        const missing = createHarness({
            response: response({ transportTrace: undefined as unknown as XosombCaptureHttpResponse["transportTrace"] })
        });
        await expect(missing.execute(missing.input)).rejects.toMatchObject({
            code: "XOSOMB_TRANSPORT_TRACE_INVALID"
        });

        const missingHop = createHarness({
            response: response({ transportTrace: [] })
        });
        await expect(missingHop.execute(missingHop.input)).rejects.toMatchObject({
            code: "XOSOMB_TRANSPORT_TRACE_INVALID"
        });

        const mismatchedUrl = createHarness({
            response: response({
                transportTrace: [{
                    url: "https://xosomb.com.vn/other-path",
                    resolvedAddresses: ["1.1.1.1"],
                    connectedAddress: "1.1.1.1"
                }]
            })
        });
        await expect(mismatchedUrl.execute(mismatchedUrl.input)).rejects.toMatchObject({
            code: "XOSOMB_TRANSPORT_TRACE_INVALID"
        });

        const privateDnsAnswer = createHarness({
            response: response({
                transportTrace: [{
                    url: sourceUrl,
                    resolvedAddresses: ["1.1.1.1", "10.0.0.7"],
                    connectedAddress: "1.1.1.1"
                }]
            })
        });
        await expect(privateDnsAnswer.execute(privateDnsAnswer.input)).rejects.toMatchObject({
            code: "XOSOMB_TRANSPORT_ADDRESS_REJECTED"
        });

        const malformedAddress = createHarness({
            response: response({
                transportTrace: [{
                    url: sourceUrl,
                    resolvedAddresses: [123 as unknown as string],
                    connectedAddress: "1.1.1.1"
                }]
            })
        });
        await expect(malformedAddress.execute(malformedAddress.input)).rejects.toMatchObject({
            code: "XOSOMB_TRANSPORT_TRACE_INVALID"
        });

        const unpinnedAddress = createHarness({
            response: response({
                transportTrace: [{
                    url: sourceUrl,
                    resolvedAddresses: ["1.1.1.1"],
                    connectedAddress: "8.8.8.8"
                }]
            })
        });
        await expect(unpinnedAddress.execute(unpinnedAddress.input)).rejects.toMatchObject({
            code: "XOSOMB_TRANSPORT_ADDRESS_REJECTED"
        });
    });

    it("requires a matching validated connection receipt for every redirect hop", async () => {
        const redirectedUrl = "https://xosomb.com.vn/results/xsmb/2026-12-02/page-two";
        const harness = createHarness({
            response: response({
                redirectChain: [redirectedUrl],
                finalUrl: redirectedUrl,
                transportTrace: [
                    {
                        url: sourceUrl,
                        resolvedAddresses: ["1.1.1.1", "8.8.8.8"],
                        connectedAddress: "1.1.1.1"
                    },
                    {
                        url: redirectedUrl,
                        resolvedAddresses: ["9.9.9.9"],
                        connectedAddress: "9.9.9.9"
                    }
                ]
            })
        });
        const result = await harness.execute(harness.input);
        expect(result.manifest.redirectChain).toEqual([redirectedUrl]);
    });

    it("rejects malformed transport response objects", async () => {
        const transport: XosombCaptureTransport = {
            capture: vi.fn(async () => null as unknown as XosombCaptureHttpResponse)
        };
        const harness = createHarness({ transport });
        await expect(harness.execute(harness.input)).rejects.toMatchObject({
            code: "XOSOMB_RESPONSE_SHAPE_INVALID"
        });
        expect(harness.putIfAbsent).not.toHaveBeenCalled();
    });

    it("rejects non-success HTTP statuses and empty or oversized bodies", async () => {
        const status = createHarness({ response: response({ status: 503 }) });
        await expect(status.execute(status.input)).rejects.toMatchObject({ code: "XOSOMB_HTTP_STATUS_REJECTED" });

        const empty = createHarness({ response: response({ body: new Uint8Array() }) });
        await expect(empty.execute(empty.input)).rejects.toMatchObject({ code: "XOSOMB_RESPONSE_BYTES_INVALID" });

        const large = createHarness({ maxResponseBytes: 4 });
        await expect(large.execute(large.input)).rejects.toMatchObject({ code: "XOSOMB_RESPONSE_TOO_LARGE" });
    });

    it("rejects unexpected media types, compressed bodies and inconsistent content length", async () => {
        const media = createHarness({ response: response({ headers: { "content-type": "application/json" } }) });
        await expect(media.execute(media.input)).rejects.toMatchObject({ code: "XOSOMB_MEDIA_TYPE_REJECTED" });

        const compressed = createHarness({
            response: response({ headers: { "content-type": "text/html", "content-encoding": "gzip" } })
        });
        await expect(compressed.execute(compressed.input)).rejects.toMatchObject({ code: "XOSOMB_CONTENT_ENCODING_REJECTED" });

        const length = createHarness({
            response: response({ headers: { "content-type": "text/html", "content-length": "1" } })
        });
        await expect(length.execute(length.input)).rejects.toMatchObject({ code: "XOSOMB_CONTENT_LENGTH_MISMATCH" });
    });

    it("rejects excessive redirects before storage", async () => {
        const harness = createHarness({
            maxRedirects: 1,
            response: response({
                redirectChain: [
                    "https://xosomb.com.vn/results/xsmb/step-one",
                    "https://xosomb.com.vn/results/xsmb/step-two"
                ],
                finalUrl: "https://xosomb.com.vn/results/xsmb/step-two"
            })
        });
        await expect(harness.execute(harness.input)).rejects.toMatchObject({
            code: "XOSOMB_REDIRECT_LIMIT_EXCEEDED"
        });
        expect(harness.putIfAbsent).not.toHaveBeenCalled();
    });

    it("rejects a store result that does not match the content-addressed key", async () => {
        const store: XosombCaptureImmutableStore = {
            putIfAbsent: vi.fn(async () => ({ storageKey: "wrong-key" }))
        };
        const harness = createHarness({ store });
        await expect(harness.execute(harness.input)).rejects.toMatchObject({
            code: "XOSOMB_IMMUTABLE_STORE_KEY_MISMATCH"
        });
    });

    it("rejects an invalid capture identity and never performs external I/O", async () => {
        const harness = createHarness();
        await expect(harness.execute({ ...harness.input, captureId: "../bad" })).rejects.toMatchObject({
            code: "INVALID_XOSOMB_CAPTURE_ID"
        });
        expect(harness.capture).not.toHaveBeenCalled();
        expect(harness.putIfAbsent).not.toHaveBeenCalled();
    });
});

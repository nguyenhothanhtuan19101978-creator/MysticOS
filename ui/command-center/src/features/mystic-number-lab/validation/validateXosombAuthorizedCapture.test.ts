import { describe, expect, it } from "vitest";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { LotterySourceRegistryEntry } from "../contracts/LotterySourceRegistryContracts";
import type { XosombCaptureAuthorization } from "../contracts/XosombCaptureAuthorizationContracts";
import {
    XOSOMB_CAPTURE_PARSER_ID,
    XOSOMB_CAPTURE_PARSER_VERSION,
    type XosombAuthorizedCaptureManifest,
    type XosombAuthorizedCaptureRequest
} from "../contracts/XosombAuthorizedCaptureContracts";
import {
    validateXosombAuthorizedCaptureManifest,
    validateXosombAuthorizedCaptureRequest
} from "./validateXosombAuthorizedCapture";

const hash = "sha256:" + "d".repeat(64);
const evidence: LotterySourceEvidenceRecord = {
    schemaVersion: 1,
    sourceId: "xosomb-candidate",
    sourceRecordId: "permission-snapshot-01",
    sourceVersion: "1",
    publisherId: "northern-council",
    authority: "official_regional_council",
    title: "Synthetic permission evidence",
    sourceUrl: "https://xosomb.com.vn/legal/permission",
    contentHash: hash,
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
    permissionEvidence: { sourceId: evidence.sourceId, sourceRecordId: evidence.sourceRecordId, contentHash: evidence.contentHash }
};
const binding = {
    authorizationId: authorization.authorizationId,
    permissionEvidence: authorization.permissionEvidence
};
const request: XosombAuthorizedCaptureRequest = {
    schemaVersion: 1,
    requestId: "xosomb-xsmb-2026-12-02",
    sourceId: "xosomb-candidate",
    publisherId: "northern-council",
    authority: "official_regional_council",
    sourceUrl: "https://xosomb.com.vn/results/xsmb/2026-12-02",
    requestedBy: "research-operator",
    requestedAt: "2026-12-03T09:00:00+07:00",
    purpose: "draw_result",
    targetType: "draw_result",
    targetId: "xsmb-2026-12-02",
    expectedMediaTypes: ["text/html"],
    captureKind: "draw_result",
    lotteryTypeId: "xsmb",
    drawDate: "2026-12-02",
    parserId: XOSOMB_CAPTURE_PARSER_ID,
    parserVersion: XOSOMB_CAPTURE_PARSER_VERSION,
    authorizationBinding: binding
};
const manifest: XosombAuthorizedCaptureManifest = {
    schemaVersion: 1,
    captureId: "capture-attempt-01",
    requestId: request.requestId,
    sourceId: "xosomb-candidate",
    sourceRecordId: "sha256-" + "e".repeat(64),
    publisherId: "northern-council",
    declaredAuthority: "official_regional_council",
    requestedUrl: request.sourceUrl,
    finalUrl: request.sourceUrl,
    redirectChain: [],
    capturedAt: "2026-12-03T09:01:00+07:00",
    httpStatus: 200,
    mediaType: "text/html",
    contentLengthBytes: 512,
    contentHash: "sha256:" + "e".repeat(64),
    captureWorkerVersion: "worker-v1",
    capturePolicyVersion: "policy-v1",
    reviewStatus: "pending_review",
    authorizationBinding: binding,
    xosombDrawResultContext: {
        captureKind: "draw_result",
        lotteryTypeId: "xsmb",
        drawDate: request.drawDate,
        parserId: XOSOMB_CAPTURE_PARSER_ID,
        parserVersion: XOSOMB_CAPTURE_PARSER_VERSION
    }
};

function requestInput(overrides: Partial<Parameters<typeof validateXosombAuthorizedCaptureRequest>[0]> = {}) {
    return {
        request,
        authorization,
        sourceRegistryEntries: [registry],
        sourceEvidenceRecords: [evidence],
        asOfDate: "2026-12-03",
        ...overrides
    };
}
function manifestInput(overrides: Partial<Parameters<typeof validateXosombAuthorizedCaptureManifest>[0]> = {}) {
    return { ...requestInput(), manifest, ...overrides };
}

describe("XOSOMB authorized capture request and manifest", () => {
    it("accepts a request only when it is bound to the approved authorization snapshot", () => {
        const result = validateXosombAuthorizedCaptureRequest(requestInput());
        expect(result.valid).toBe(true);
    });

    it("rejects a request with a substituted authorization binding", () => {
        const result = validateXosombAuthorizedCaptureRequest(requestInput({
            request: { ...request, authorizationBinding: { ...binding, authorizationId: "other-authorization" } }
        }));
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_REQUEST_AUTHORIZATION_BINDING_MISMATCH");
    });

    it("rejects request URLs outside the permission path scope", () => {
        const result = validateXosombAuthorizedCaptureRequest(requestInput({
            request: { ...request, sourceUrl: "https://xosomb.com.vn/legal/terms" }
        }));
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("authorization.XOSOMB_PATH_NOT_AUTHORIZED");
    });

    it("pins the XOSOMB parser identity and version", () => {
        const result = validateXosombAuthorizedCaptureRequest(requestInput({
            request: { ...request, parserVersion: "2" }
        }));
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_PARSER_PROFILE_MISMATCH");
    });

    it("accepts a pending manifest bound to the exact request, permission and parser context", () => {
        const result = validateXosombAuthorizedCaptureManifest(manifestInput());
        expect(result.valid).toBe(true);
        if (result.valid) expect(result.value.reviewStatus).toBe("pending_review");
    });

    it("rejects a manifest that loses or substitutes the authorization binding", () => {
        const result = validateXosombAuthorizedCaptureManifest(manifestInput({
            manifest: { ...manifest, authorizationBinding: { ...binding, authorizationId: "different-auth" } }
        }));
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_MANIFEST_AUTHORIZATION_BINDING_MISMATCH");
    });

    it("rejects a manifest whose parser provenance differs from the request", () => {
        const result = validateXosombAuthorizedCaptureManifest(manifestInput({
            manifest: { ...manifest, xosombDrawResultContext: { ...manifest.xosombDrawResultContext, parserVersion: "2" } }
        }));
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_MANIFEST_DRAW_CONTEXT_MISMATCH");
    });

    it("rejects redirects outside the explicitly authorized path scope", () => {
        const result = validateXosombAuthorizedCaptureManifest(manifestInput({
            manifest: { ...manifest, finalUrl: "https://xosomb.com.vn/legal/terms", redirectChain: ["https://xosomb.com.vn/legal/terms"] }
        }));
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("manifest.XOSOMB_PATH_NOT_AUTHORIZED");
    });
});

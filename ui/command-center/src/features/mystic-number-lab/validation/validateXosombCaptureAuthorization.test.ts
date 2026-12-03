import { describe, expect, it } from "vitest";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { LotterySourceRegistryEntry } from "../contracts/LotterySourceRegistryContracts";
import type { XosombCaptureAuthorization } from "../contracts/XosombCaptureAuthorizationContracts";
import { validateXosombCaptureAuthorization } from "./validateXosombCaptureAuthorization";

const hash = "sha256:" + "b".repeat(64);
const permissionEvidence: LotterySourceEvidenceRecord = {
    schemaVersion: 1,
    sourceId: "xosomb-candidate",
    sourceRecordId: "council-permission-01",
    sourceVersion: "1",
    publisherId: "northern-council",
    authority: "official_regional_council",
    title: "Synthetic permission evidence fixture",
    sourceUrl: "https://xosomb.com.vn/legal/permission-notice",
    contentHash: hash,
    retrievedAt: "2026-12-01T10:00:00+07:00",
    mediaType: "application/pdf",
    language: "vi"
};

const registryEntry: LotterySourceRegistryEntry = {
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
    reviewEvidence: [{
        sourceId: permissionEvidence.sourceId,
        sourceRecordId: permissionEvidence.sourceRecordId,
        contentHash: permissionEvidence.contentHash
    }]
};

const authorization: XosombCaptureAuthorization = {
    schemaVersion: 1,
    authorizationId: "xosomb-result-capture-authorization-v1",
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
    reviewerId: "source-governance-reviewer",
    permissionEvidence: {
        sourceId: permissionEvidence.sourceId,
        sourceRecordId: permissionEvidence.sourceRecordId,
        contentHash: permissionEvidence.contentHash
    }
};

function validate(overrides: {
    authorization?: unknown;
    sourceRegistryEntries?: readonly LotterySourceRegistryEntry[];
    sourceEvidenceRecords?: readonly LotterySourceEvidenceRecord[];
    asOfDate?: string;
    requestedUrl?: string;
    requestedMethod?: string;
    requestedMediaType?: string;
} = {}) {
    return validateXosombCaptureAuthorization({
        authorization: overrides.authorization ?? authorization,
        sourceRegistryEntries: overrides.sourceRegistryEntries ?? [registryEntry],
        sourceEvidenceRecords: overrides.sourceEvidenceRecords ?? [permissionEvidence],
        asOfDate: overrides.asOfDate ?? "2026-12-03",
        requestedUrl: overrides.requestedUrl ?? "https://xosomb.com.vn/results/xsmb/2026-12-02",
        requestedMethod: overrides.requestedMethod ?? "GET",
        requestedMediaType: overrides.requestedMediaType ?? "text/html"
    });
}

describe("validateXosombCaptureAuthorization", () => {
    it("accepts only an approved, effective, evidence-backed official regional source and in-scope request", () => {
        const result = validate();
        expect(result.valid).toBe(true);
        if (result.valid) expect(result.value.authorizationId).toBe(authorization.authorizationId);
    });

    it("does not treat public website access as automated capture permission", () => {
        const result = validate({
            authorization: {
                ...authorization,
                permissionBasis: "public_access",
                status: "pending_review"
            }
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.issues.map(item => item.code)).toContain("XOSOMB_AUTOMATION_PERMISSION_EVIDENCE_REQUIRED");
            expect(result.issues.map(item => item.code)).toContain("XOSOMB_CAPTURE_AUTHORIZATION_NOT_APPROVED");
        }
    });

    it("blocks a source that is not approved in the Source Registry", () => {
        const result = validate({
            sourceRegistryEntries: [{ ...registryEntry, reviewStatus: "pending_review" }]
        });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("APPROVED_LOTTERY_SOURCE_NOT_FOUND");
    });

    it("blocks an origin outside the registry canonical origin", () => {
        const result = validate({ requestedUrl: "https://www.xosomb.com.vn/results/xsmb/2026-12-02" });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_ORIGIN_NOT_AUTHORIZED");
    });

    it("rejects insecure URLs, embedded credentials, non-standard ports and fragments", () => {
        for (const requestedUrl of [
            "http://xosomb.com.vn/results/xsmb/2026-12-02",
            "https://user:secret@xosomb.com.vn/results/xsmb/2026-12-02",
            "https://xosomb.com.vn:8443/results/xsmb/2026-12-02",
            "https://xosomb.com.vn/results/xsmb/2026-12-02#fragment"
        ]) {
            const result = validate({ requestedUrl });
            expect(result.valid).toBe(false);
            if (!result.valid) expect(result.issues.map(item => item.code)).toContain("INVALID_XOSOMB_REQUEST_URL");
        }
    });

    it("rejects encoded separators, dot segments and double-encoded URL paths", () => {
        for (const requestedUrl of [
            "https://xosomb.com.vn/results/xsmb%2f..%2flegal",
            "https://xosomb.com.vn/results/xsmb/%2e%2e/legal",
            "https://xosomb.com.vn/results/xsmb%5c..%5clegal",
            "https://xosomb.com.vn/results/xsmb%252f..%252flegal",
            "https://xosomb.com.vn/results\\xsmb/2026-12-02",
            "https://xosomb.com.vn/results/xsmb/2026-12-02?format=json"
        ]) {
            const result = validate({ requestedUrl });
            expect(result.valid).toBe(false);
            if (!result.valid) expect(result.issues.map(item => item.code)).toContain("INVALID_XOSOMB_REQUEST_URL");
        }
    });

    it("rejects encoded or whitespace-bearing authorization path prefixes", () => {
        for (const prefix of ["/results/%78smb", "/results/xsmb%2f", "/results/xsmb\\"]) {
            const result = validate({ authorization: { ...authorization, allowedPathPrefixes: [prefix] } });
            expect(result.valid).toBe(false);
            if (!result.valid) expect(result.issues.map(item => item.code)).toContain("INVALID_XOSOMB_ALLOWED_PATHS");
        }
    });

    it("blocks a path outside the explicitly authorized path prefixes", () => {
        const result = validate({ requestedUrl: "https://xosomb.com.vn/legal/terms" });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_PATH_NOT_AUTHORIZED");
    });

    it("blocks methods and media types outside the authorization", () => {
        const method = validate({ requestedMethod: "POST" });
        const media = validate({ requestedMediaType: "application/json" });
        expect(method.valid).toBe(false);
        expect(media.valid).toBe(false);
    });

    it("blocks an authorization outside its effective period", () => {
        const result = validate({ asOfDate: "2026-11-30" });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_CAPTURE_AUTHORIZATION_OUT_OF_DATE");
    });

    it("requires permission evidence to resolve to the exact immutable snapshot and publisher", () => {
        const result = validate({
            sourceEvidenceRecords: [{ ...permissionEvidence, contentHash: "sha256:" + "c".repeat(64) }]
        });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_PERMISSION_EVIDENCE_NOT_FOUND");
    });

    it("rejects unknown source access policy even when a permission record is otherwise supplied", () => {
        const result = validate({
            sourceRegistryEntries: [{ ...registryEntry, accessPolicy: "unknown" }]
        });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_SOURCE_ACCESS_POLICY_UNKNOWN");
    });
});

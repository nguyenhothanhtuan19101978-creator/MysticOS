import { describe, expect, it } from "vitest";
import type { LotterySourceEvidenceRecord } from "../../contracts/LotterySourceEvidenceContracts";
import type { LotterySourceRegistryEntry } from "../../contracts/LotterySourceRegistryContracts";
import type { XosombCaptureAuthorization } from "../../contracts/XosombCaptureAuthorizationContracts";
import { XOSOMB_CAPTURE_PARSER_ID, XOSOMB_CAPTURE_PARSER_VERSION } from "../../contracts/XosombAuthorizedCaptureContracts";
import { createXosombAuthorizedCaptureRequest } from "./createXosombAuthorizedCaptureRequest";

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

function create(overrides: {
    authorization?: unknown;
    sourceRegistryEntries?: readonly LotterySourceRegistryEntry[];
    sourceEvidenceRecords?: readonly LotterySourceEvidenceRecord[];
    requestId?: string;
    requestedBy?: string;
    requestedAt?: string;
    drawDate?: string;
    requestedPath?: string;
} = {}) {
    return createXosombAuthorizedCaptureRequest({
        authorization: overrides.authorization === undefined ? authorization : overrides.authorization,
        sourceRegistryEntries: overrides.sourceRegistryEntries ?? [registry],
        sourceEvidenceRecords: overrides.sourceEvidenceRecords ?? [evidence],
        requestId: overrides.requestId ?? "xosomb-xsmb-2026-12-02",
        requestedBy: overrides.requestedBy ?? "research-operator",
        requestedAt: overrides.requestedAt ?? "2026-12-03T09:00:00+07:00",
        drawDate: overrides.drawDate ?? "2026-12-02",
        requestedPath: overrides.requestedPath ?? "/results/xsmb/2026-12-02"
    });
}

describe("createXosombAuthorizedCaptureRequest", () => {
    it("creates a request only after authorization and source governance pass", () => {
        const result = create();
        expect(result.valid).toBe(true);
        if (result.valid) {
            expect(result.value.sourceId).toBe("xosomb-candidate");
            expect(result.value.publisherId).toBe("northern-council");
            expect(result.value.authority).toBe("official_regional_council");
            expect(result.value.sourceUrl).toBe("https://xosomb.com.vn/results/xsmb/2026-12-02");
            expect(result.value.parserId).toBe(XOSOMB_CAPTURE_PARSER_ID);
            expect(result.value.parserVersion).toBe(XOSOMB_CAPTURE_PARSER_VERSION);
            expect(result.value.authorizationBinding).toEqual({
                authorizationId: authorization.authorizationId,
                permissionEvidence: authorization.permissionEvidence
            });
        }
    });

    it("blocks a missing authorization", () => {
        const result = create({ authorization: null });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_CAPTURE_AUTHORIZATION_NOT_OBJECT");
    });

    it("blocks pending and suspended authorizations", () => {
        for (const status of ["pending_review", "suspended", "expired"] as const) {
            const result = create({ authorization: { ...authorization, status } });
            expect(result.valid).toBe(false);
            if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_CAPTURE_AUTHORIZATION_NOT_APPROVED");
        }
    });

    it("blocks an authorization whose effective period has ended", () => {
        const result = create({ authorization: { ...authorization, effectiveTo: "2026-12-02" } });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_CAPTURE_AUTHORIZATION_OUT_OF_DATE");
    });

    it("blocks an unapproved source registry entry", () => {
        const result = create({ sourceRegistryEntries: [{ ...registry, reviewStatus: "pending_review" }] });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("APPROVED_LOTTERY_SOURCE_NOT_FOUND");
    });

    it("blocks paths outside the approved prefix", () => {
        const result = create({ requestedPath: "/legal/terms" });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(item => item.code)).toContain("XOSOMB_PATH_NOT_AUTHORIZED");
    });

    it("rejects path traversal, query strings and authority-relative paths before URL construction", () => {
        for (const requestedPath of [
            "/results/xsmb/../legal/terms",
            "/results/xsmb?format=json",
            "//attacker.example/results/xsmb",
            "/results\\xsmb"
        ]) {
            const result = create({ requestedPath });
            expect(result.valid).toBe(false);
            if (!result.valid) expect(result.issues.map(item => item.code)).toContain("INVALID_XOSOMB_FACTORY_PATH");
        }
    });

    it("does not accept caller-controlled publisher, parser or source URL fields", () => {
        const result = create();
        expect(result.valid).toBe(true);
        if (result.valid) {
            expect(result.value.publisherId).not.toBe("caller-publisher");
            expect(result.value.parserId).toBe(XOSOMB_CAPTURE_PARSER_ID);
            expect(result.value.sourceUrl).not.toBe("https://attacker.example/results");
        }
    });

    it("returns a deeply frozen request whose security-critical fields cannot be changed", () => {\n        const result = create();\n        expect(result.valid).toBe(true);\n        if (result.valid) {\n            expect(Object.isFrozen(result.value)).toBe(true);\n            expect(Object.isFrozen(result.value.expectedMediaTypes)).toBe(true);\n            expect(Object.isFrozen(result.value.authorizationBinding)).toBe(true);\n            expect(Object.isFrozen(result.value.authorizationBinding.permissionEvidence)).toBe(true);\n            expect(Reflect.set(result.value, "publisherId", "attacker")).toBe(false);\n            expect(Reflect.set(result.value.authorizationBinding, "authorizationId", "attacker")).toBe(false);\n            expect(Reflect.set(result.value.authorizationBinding.permissionEvidence, "contentHash", "sha256:" + "f".repeat(64))).toBe(false);\n            expect(result.value.publisherId).toBe("northern-council");\n        }\n    });\n\n    it("rejects encoded path separators, dot segments and double-encoding", () => {\n        for (const requestedPath of [\n            "/results/xsmb%2f..%2flegal",\n            "/results/xsmb/%2e%2e/legal",\n            "/results/xsmb%5c..%5clegal",\n            "/results/xsmb%252f..%252flegal"\n        ]) {\n            const result = create({ requestedPath });\n            expect(result.valid).toBe(false);\n            if (!result.valid) expect(result.issues.map(item => item.code)).toContain("INVALID_XOSOMB_FACTORY_PATH");\n        }\n    });\n\n    it("rejects malformed request identity and dates", () => {
        expect(create({ requestId: "../bad" }).valid).toBe(false);
        expect(create({ requestedBy: "" }).valid).toBe(false);
        expect(create({ requestedAt: "2026-02-30T09:00:00+07:00" }).valid).toBe(false);
        expect(create({ drawDate: "2026-02-30" }).valid).toBe(false);
    });
});

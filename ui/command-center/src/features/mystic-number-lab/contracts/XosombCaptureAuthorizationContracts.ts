import type { LotterySourceEvidenceRecord } from "./LotterySourceEvidenceContracts";

export const XOSOMB_CAPTURE_AUTHORIZATION_SCHEMA_VERSION = 1 as const;

/**
 * Separate, evidence-backed permission for automated acquisition.
 * A public website or a public source-registry accessPolicy is not, by itself,
 * permission to crawl or automate requests.
 */
export interface XosombCaptureAuthorization {
    readonly schemaVersion: typeof XOSOMB_CAPTURE_AUTHORIZATION_SCHEMA_VERSION;
    readonly authorizationId: string;
    readonly sourceId: "xosomb-candidate";
    readonly publisherId: string;
    readonly canonicalOrigin: string;
    /** Exact path prefixes; an empty list authorizes no paths. */
    readonly allowedPathPrefixes: readonly string[];
    readonly allowedMethods: readonly ["GET"];
    readonly allowedMediaTypes: readonly ["text/html"];
    readonly purpose: "draw_result";
    readonly permissionBasis: "publisher_terms" | "written_permission" | "license";
    readonly status: "approved" | "pending_review" | "suspended" | "expired";
    readonly effectiveFrom: string;
    readonly effectiveTo?: string;
    readonly reviewedAt: string;
    readonly reviewerId: string;
    readonly permissionEvidence: {
        readonly sourceId: string;
        readonly sourceRecordId: string;
        readonly contentHash: string;
    };
}

export interface XosombCaptureAuthorizationValidationInput {
    readonly authorization: unknown;
    readonly sourceRegistryEntries: readonly unknown[];
    readonly sourceEvidenceRecords: readonly LotterySourceEvidenceRecord[];
    readonly asOfDate: string;
    readonly requestedUrl: string;
    readonly requestedMethod: string;
    readonly requestedMediaType: string;
}

import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { LotterySourceRegistryEntry } from "../contracts/LotterySourceRegistryContracts";
import type {
    XosombAuthorizedCaptureManifest,
    XosombAuthorizedCaptureRequest,
    XosombCaptureAuthorizationBinding
} from "../contracts/XosombAuthorizedCaptureContracts";
import { XOSOMB_CAPTURE_PARSER_ID, XOSOMB_CAPTURE_PARSER_VERSION } from "../contracts/XosombAuthorizedCaptureContracts";
import type { XosombCaptureAuthorization } from "../contracts/XosombCaptureAuthorizationContracts";
import { validateLotteryEvidenceCaptureManifest } from "./validateLotteryEvidenceCaptureManifest";
import { validateXosombCaptureAuthorization } from "./validateXosombCaptureAuthorization";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const HASH = /^sha256:[a-f0-9]{64}$/;

function issue(code: string, path: string, message: string): ValidationIssue {
    return { code, path, message, severity: "error" };
}

function isOffsetTimestamp(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/.test(value)) return false;
    return Number.isFinite(Date.parse(value));
}

function isDate(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00.000Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isBinding(value: unknown): value is XosombCaptureAuthorizationBinding {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const binding = value as Record<string, unknown>;
    const evidence = binding.permissionEvidence;
    if (!evidence || typeof evidence !== "object" || Array.isArray(evidence)) return false;
    const ref = evidence as Record<string, unknown>;
    return typeof binding.authorizationId === "string" && ID.test(binding.authorizationId) &&
        typeof ref.sourceId === "string" && ID.test(ref.sourceId) &&
        typeof ref.sourceRecordId === "string" && ID.test(ref.sourceRecordId) &&
        typeof ref.contentHash === "string" && HASH.test(ref.contentHash);
}

function sameBinding(left: unknown, right: unknown): boolean {
    if (!isBinding(left) || !isBinding(right)) return false;
    return left.authorizationId === right.authorizationId &&
        left.permissionEvidence.sourceId === right.permissionEvidence.sourceId &&
        left.permissionEvidence.sourceRecordId === right.permissionEvidence.sourceRecordId &&
        left.permissionEvidence.contentHash === right.permissionEvidence.contentHash;
}

export interface ValidateXosombAuthorizedCaptureRequestInput {
    readonly request: unknown;
    readonly authorization: unknown;
    readonly sourceRegistryEntries: readonly LotterySourceRegistryEntry[];
    readonly sourceEvidenceRecords: readonly LotterySourceEvidenceRecord[];
    readonly asOfDate: string;
}

/** Validates a XOSOMB request envelope and its independently approved permission. */
export function validateXosombAuthorizedCaptureRequest(
    input: ValidateXosombAuthorizedCaptureRequestInput
): ValidationResult<XosombAuthorizedCaptureRequest> {
    if (!input.request || typeof input.request !== "object" || Array.isArray(input.request)) {
        return validationFailure([issue("XOSOMB_CAPTURE_REQUEST_NOT_OBJECT", "$", "XOSOMB capture request must be an object.")]);
    }
    const request = input.request as Record<string, unknown>;
    const issues: ValidationIssue[] = [];

    if (request.schemaVersion !== 1) issues.push(issue("INVALID_XOSOMB_CAPTURE_REQUEST_SCHEMA", "schemaVersion", "Only capture request schema version 1 is supported."));
    for (const field of ["requestId", "requestedBy", "targetId"] as const) {
        if (typeof request[field] !== "string" || !ID.test(request[field] as string)) issues.push(issue("INVALID_XOSOMB_CAPTURE_REQUEST_ID", field, field + " must be a stable identifier."));
    }
    if (request.sourceId !== "xosomb-candidate") issues.push(issue("INVALID_XOSOMB_CAPTURE_SOURCE_ID", "sourceId", "XOSOMB requests must use the candidate source identity."));
    if (request.authority !== "official_regional_council") issues.push(issue("INVALID_XOSOMB_CAPTURE_AUTHORITY", "authority", "XOSOMB requests must retain the declared regional council authority class."));
    if (request.targetType !== "draw_result" || request.captureKind !== "draw_result") issues.push(issue("INVALID_XOSOMB_CAPTURE_KIND", "targetType", "XOSOMB request must target a draw result."));
    if (request.lotteryTypeId !== "xsmb") issues.push(issue("INVALID_XOSOMB_LOTTERY_TYPE", "lotteryTypeId", "XOSOMB candidate request is limited to XSMB."));
    if (!isDate(request.drawDate)) issues.push(issue("INVALID_XOSOMB_DRAW_DATE", "drawDate", "drawDate must be a real YYYY-MM-DD date."));
    if (typeof request.targetId === "string" && isDate(request.drawDate) && request.targetId !== "xsmb-" + request.drawDate) {
        issues.push(issue("XOSOMB_DRAW_TARGET_ID_MISMATCH", "targetId", "targetId must equal xsmb- followed by drawDate."));
    }
    if (request.parserId !== XOSOMB_CAPTURE_PARSER_ID || request.parserVersion !== XOSOMB_CAPTURE_PARSER_VERSION) {
        issues.push(issue("XOSOMB_PARSER_PROFILE_MISMATCH", "parserId", "XOSOMB requests must pin the reviewed Northern XSMB parser identity and version."));
    }
    if (typeof request.publisherId !== "string" || !ID.test(request.publisherId)) issues.push(issue("INVALID_XOSOMB_PUBLISHER_ID", "publisherId", "publisherId must be a stable identifier."));
    if (typeof request.sourceUrl !== "string") issues.push(issue("INVALID_XOSOMB_REQUEST_URL", "sourceUrl", "sourceUrl must be a URL authorized by the permission gate."));
    if (!isOffsetTimestamp(request.requestedAt)) issues.push(issue("INVALID_XOSOMB_REQUESTED_AT", "requestedAt", "requestedAt must be timezone-aware."));
    else if (request.requestedAt.slice(0, 10) !== input.asOfDate) issues.push(issue("XOSOMB_REQUEST_DATE_MISMATCH", "requestedAt", "The request timestamp local date must match the authorization evaluation date."));
    if (request.purpose !== "draw_result") issues.push(issue("INVALID_XOSOMB_REQUEST_PURPOSE", "purpose", "XOSOMB request purpose must be draw_result."));
    if (!Array.isArray(request.expectedMediaTypes) || request.expectedMediaTypes.length !== 1 || request.expectedMediaTypes[0] !== "text/html") {
        issues.push(issue("INVALID_XOSOMB_REQUEST_MEDIA_TYPES", "expectedMediaTypes", "XOSOMB result requests authorize text/html only."));
    }
    if (!isBinding(request.authorizationBinding)) issues.push(issue("INVALID_XOSOMB_AUTHORIZATION_BINDING", "authorizationBinding", "Request must carry an authorization ID and exact immutable permission evidence reference."));
    if (!isDate(input.asOfDate)) issues.push(issue("INVALID_XOSOMB_CAPTURE_AS_OF_DATE", "asOfDate", "asOfDate must be a real YYYY-MM-DD date."));
    if (issues.length) return validationFailure(issues);

    const authorizationResult = validateXosombCaptureAuthorization({
        authorization: input.authorization,
        sourceRegistryEntries: input.sourceRegistryEntries,
        sourceEvidenceRecords: input.sourceEvidenceRecords,
        asOfDate: input.asOfDate,
        requestedUrl: request.sourceUrl as string,
        requestedMethod: "GET",
        requestedMediaType: "text/html"
    });
    if (!authorizationResult.valid) return validationFailure(authorizationResult.issues.map(item => ({ ...item, path: "authorization." + item.path })));

    const authorization = authorizationResult.value;
    if (request.publisherId !== authorization.publisherId) {
        return validationFailure([issue("XOSOMB_REQUEST_PUBLISHER_MISMATCH", "publisherId", "Request publisherId must match the approved authorization publisher.")]);
    }
    const expectedBinding: XosombCaptureAuthorizationBinding = {
        authorizationId: authorization.authorizationId,
        permissionEvidence: authorization.permissionEvidence
    };
    if (!sameBinding(request.authorizationBinding, expectedBinding)) {
        return validationFailure([issue("XOSOMB_REQUEST_AUTHORIZATION_BINDING_MISMATCH", "authorizationBinding", "Request authorization binding must match the exact approved authorization and immutable permission snapshot.")]);
    }

    return validationSuccess(input.request as XosombAuthorizedCaptureRequest);
}

export interface ValidateXosombAuthorizedCaptureManifestInput extends ValidateXosombAuthorizedCaptureRequestInput {
    readonly manifest: unknown;
}

/**
 * Binds a pending capture receipt to the exact authorized request. This is a
 * metadata validator only; it neither performs capture nor verifies stored bytes.
 */
export function validateXosombAuthorizedCaptureManifest(
    input: ValidateXosombAuthorizedCaptureManifestInput
): ValidationResult<XosombAuthorizedCaptureManifest> {
    const requestResult = validateXosombAuthorizedCaptureRequest(input);
    if (!requestResult.valid) return validationFailure(requestResult.issues.map(item => ({ ...item, path: "request." + item.path })));

    const manifestResult = validateLotteryEvidenceCaptureManifest(input.manifest);
    if (!manifestResult.valid) return validationFailure(manifestResult.issues.map(item => ({ ...item, path: "manifest." + item.path })));

    const request = requestResult.value;
    const manifest = input.manifest as Record<string, unknown>;
    const context = manifest.xosombDrawResultContext;
    const issues: ValidationIssue[] = [];

    if (manifest.sourceId !== "xosomb-candidate" || manifest.publisherId !== request.publisherId ||
        manifest.declaredAuthority !== "official_regional_council" || manifest.requestId !== request.requestId ||
        manifest.requestedUrl !== request.sourceUrl) {
        issues.push(issue("XOSOMB_MANIFEST_REQUEST_IDENTITY_MISMATCH", "manifest", "Manifest source, publisher, authority, request and requested URL must match the authorized XOSOMB request."));
    }
    if (manifest.mediaType !== "text/html") issues.push(issue("XOSOMB_MANIFEST_MEDIA_TYPE_MISMATCH", "manifest.mediaType", "XOSOMB result snapshots must remain text/html."));
    if (!sameBinding(manifest.authorizationBinding, request.authorizationBinding)) {
        issues.push(issue("XOSOMB_MANIFEST_AUTHORIZATION_BINDING_MISMATCH", "manifest.authorizationBinding", "Manifest must preserve the exact authorization and permission evidence binding from the request."));
    }
    if (!context || typeof context !== "object" || Array.isArray(context)) {
        issues.push(issue("XOSOMB_MANIFEST_DRAW_CONTEXT_REQUIRED", "manifest.xosombDrawResultContext", "Manifest must preserve XOSOMB draw date and parser provenance."));
    } else {
        const draw = context as Record<string, unknown>;
        if (draw.captureKind !== "draw_result" || draw.lotteryTypeId !== "xsmb" ||
            draw.drawDate !== request.drawDate || draw.parserId !== XOSOMB_CAPTURE_PARSER_ID ||
            draw.parserVersion !== XOSOMB_CAPTURE_PARSER_VERSION) {
            issues.push(issue("XOSOMB_MANIFEST_DRAW_CONTEXT_MISMATCH", "manifest.xosombDrawResultContext", "Manifest draw context must exactly match the authorized request and pinned parser."));
        }
    }

    const destinations = [manifest.finalUrl, ...(Array.isArray(manifest.redirectChain) ? manifest.redirectChain : [])];
    for (const destination of destinations) {
        if (typeof destination !== "string") {
            issues.push(issue("XOSOMB_MANIFEST_REDIRECT_URL_INVALID", "manifest.redirectChain", "Every final and redirect URL must be a string."));
            continue;
        }
        const gate = validateXosombCaptureAuthorization({
            authorization: input.authorization,
            sourceRegistryEntries: input.sourceRegistryEntries,
            sourceEvidenceRecords: input.sourceEvidenceRecords,
            asOfDate: input.asOfDate,
            requestedUrl: destination,
            requestedMethod: "GET",
            requestedMediaType: "text/html"
        });
        if (!gate.valid) issues.push(...gate.issues.map(item => ({ ...item, path: "manifest." + item.path })));
    }

    if (issues.length) return validationFailure(issues);
    return validationSuccess(input.manifest as XosombAuthorizedCaptureManifest);
}

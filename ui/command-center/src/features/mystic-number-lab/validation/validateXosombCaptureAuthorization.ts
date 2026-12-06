import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { LotterySourceRegistryEntry } from "../contracts/LotterySourceRegistryContracts";
import type { XosombCaptureAuthorization } from "../contracts/XosombCaptureAuthorizationContracts";
import { resolveApprovedLotterySource } from "../registry/LotterySourceRegistry";
import {
  validationFailure,
  validationSuccess,
  type ValidationIssue,
  type ValidationResult,
} from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const HASH = /^sha256:[a-f0-9]{64}$/;

function issue(code: string, path: string, message: string): ValidationIssue {
  return { code, path, message, severity: "error" };
}

function containsAsciiControlCharacter(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 0x20 || code === 0x7f) return true;
  }
  return false;
}

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(value + "T00:00:00.000Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function isOffsetTimestamp(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(
      value,
    )
  )
    return false;
  return Number.isFinite(Date.parse(value));
}

/**
 * Gate for a future XOSOMB acquisition adapter. This validates permission and
 * source governance only; it does not fetch, resolve DNS, approve a publisher,
 * or make a capture request executable.
 */
export function validateXosombCaptureAuthorization(input: {
  readonly authorization: unknown;
  readonly sourceRegistryEntries: readonly LotterySourceRegistryEntry[];
  readonly sourceEvidenceRecords: readonly LotterySourceEvidenceRecord[];
  readonly asOfDate: string;
  readonly requestedUrl: string;
  readonly requestedMethod: string;
  readonly requestedMediaType: string;
}): ValidationResult<XosombCaptureAuthorization> {
  const value = input.authorization;
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return validationFailure([
      issue(
        "XOSOMB_CAPTURE_AUTHORIZATION_NOT_OBJECT",
        "$",
        "XOSOMB capture authorization must be an object.",
      ),
    ]);
  }
  const record = value as Record<string, unknown>;
  const issues: ValidationIssue[] = [];

  if (record.schemaVersion !== 1)
    issues.push(
      issue(
        "UNSUPPORTED_XOSOMB_CAPTURE_AUTHORIZATION_SCHEMA",
        "schemaVersion",
        "Only authorization schema version 1 is supported.",
      ),
    );
  for (const field of [
    "authorizationId",
    "publisherId",
    "reviewerId",
  ] as const) {
    if (typeof record[field] !== "string" || !ID.test(record[field] as string))
      issues.push(
        issue(
          "INVALID_XOSOMB_CAPTURE_AUTHORIZATION_ID",
          field,
          field + " must be a stable identifier.",
        ),
      );
  }
  if (record.sourceId !== "xosomb-candidate")
    issues.push(
      issue(
        "INVALID_XOSOMB_CAPTURE_SOURCE_ID",
        "sourceId",
        "Authorization must identify the XOSOMB candidate source.",
      ),
    );
  if (record.purpose !== "draw_result")
    issues.push(
      issue(
        "INVALID_XOSOMB_CAPTURE_PURPOSE",
        "purpose",
        "Authorization is limited to draw-result acquisition.",
      ),
    );
  if (
    !["publisher_terms", "written_permission", "license"].includes(
      String(record.permissionBasis),
    )
  ) {
    issues.push(
      issue(
        "XOSOMB_AUTOMATION_PERMISSION_EVIDENCE_REQUIRED",
        "permissionBasis",
        "Public availability alone is not an automation permission basis.",
      ),
    );
  }
  if (record.status !== "approved")
    issues.push(
      issue(
        "XOSOMB_CAPTURE_AUTHORIZATION_NOT_APPROVED",
        "status",
        "XOSOMB acquisition remains blocked until permission is independently approved.",
      ),
    );
  if (!isDate(record.effectiveFrom))
    issues.push(
      issue(
        "INVALID_XOSOMB_AUTHORIZATION_EFFECTIVE_FROM",
        "effectiveFrom",
        "effectiveFrom must be a real YYYY-MM-DD date.",
      ),
    );
  if (record.effectiveTo !== undefined && !isDate(record.effectiveTo))
    issues.push(
      issue(
        "INVALID_XOSOMB_AUTHORIZATION_EFFECTIVE_TO",
        "effectiveTo",
        "effectiveTo must be a real YYYY-MM-DD date.",
      ),
    );
  if (
    isDate(record.effectiveFrom) &&
    isDate(record.effectiveTo) &&
    record.effectiveTo < record.effectiveFrom
  )
    issues.push(
      issue(
        "INVALID_XOSOMB_AUTHORIZATION_RANGE",
        "effectiveTo",
        "effectiveTo cannot precede effectiveFrom.",
      ),
    );
  if (!isOffsetTimestamp(record.reviewedAt))
    issues.push(
      issue(
        "INVALID_XOSOMB_AUTHORIZATION_REVIEWED_AT",
        "reviewedAt",
        "reviewedAt must be timezone-aware.",
      ),
    );
  if (
    !Array.isArray(record.allowedPathPrefixes) ||
    record.allowedPathPrefixes.length === 0 ||
    record.allowedPathPrefixes.some(
      (path) =>
        typeof path !== "string" ||
        !path.startsWith("/") ||
        path.startsWith("//") ||
        path.includes("..") ||
        path.includes("?") ||
        path.includes("#") ||
        path.includes("%") ||
        path.includes("\\") ||
        containsAsciiControlCharacter(path),
    )
  ) {
    issues.push(
      issue(
        "INVALID_XOSOMB_ALLOWED_PATHS",
        "allowedPathPrefixes",
        "At least one safe absolute path prefix is required.",
      ),
    );
  }
  if (
    !Array.isArray(record.allowedMethods) ||
    record.allowedMethods.length !== 1 ||
    record.allowedMethods[0] !== "GET"
  ) {
    issues.push(
      issue(
        "INVALID_XOSOMB_ALLOWED_METHODS",
        "allowedMethods",
        "Only GET is supported by this candidate acquisition profile.",
      ),
    );
  }
  if (
    !Array.isArray(record.allowedMediaTypes) ||
    record.allowedMediaTypes.length !== 1 ||
    record.allowedMediaTypes[0] !== "text/html"
  ) {
    issues.push(
      issue(
        "INVALID_XOSOMB_ALLOWED_MEDIA_TYPES",
        "allowedMediaTypes",
        "Only text/html is supported by this candidate acquisition profile.",
      ),
    );
  }

  const evidenceRef = record.permissionEvidence;
  if (
    !evidenceRef ||
    typeof evidenceRef !== "object" ||
    Array.isArray(evidenceRef)
  ) {
    issues.push(
      issue(
        "XOSOMB_PERMISSION_EVIDENCE_REQUIRED",
        "permissionEvidence",
        "An immutable permission evidence reference is required.",
      ),
    );
  } else {
    const ref = evidenceRef as Record<string, unknown>;
    if (
      typeof ref.sourceId !== "string" ||
      !ID.test(ref.sourceId) ||
      typeof ref.sourceRecordId !== "string" ||
      !ID.test(ref.sourceRecordId) ||
      typeof ref.contentHash !== "string" ||
      !HASH.test(ref.contentHash)
    ) {
      issues.push(
        issue(
          "INVALID_XOSOMB_PERMISSION_EVIDENCE_REFERENCE",
          "permissionEvidence",
          "Permission evidence must identify an immutable snapshot and SHA-256 hash.",
        ),
      );
    } else {
      const evidence = input.sourceEvidenceRecords.find(
        (item) =>
          item.sourceId === ref.sourceId &&
          item.sourceRecordId === ref.sourceRecordId &&
          item.contentHash === ref.contentHash &&
          item.publisherId === record.publisherId &&
          item.authority === "official_regional_council",
      );
      if (!evidence)
        issues.push(
          issue(
            "XOSOMB_PERMISSION_EVIDENCE_NOT_FOUND",
            "permissionEvidence",
            "Permission evidence must resolve to an exact immutable snapshot published by the declared regional council.",
          ),
        );
    }
  }

  if (!isDate(input.asOfDate))
    issues.push(
      issue(
        "INVALID_XOSOMB_CAPTURE_AS_OF_DATE",
        "asOfDate",
        "asOfDate must be a real YYYY-MM-DD date.",
      ),
    );
  if (issues.length) return validationFailure(issues);

  const resolved = resolveApprovedLotterySource(
    input.sourceRegistryEntries,
    {
      sourceId: "xosomb-candidate",
      asOfDate: input.asOfDate,
      regionId: "north",
    },
    input.sourceEvidenceRecords,
  );
  if (!resolved.valid) {
    return validationFailure(
      resolved.issues.map((item) => ({
        ...item,
        path: "sourceRegistry." + item.path,
      })),
    );
  }

  const source = resolved.value;
  const canonical = new URL(source.canonicalUrl);
  let requested: URL;
  try {
    if (input.requestedUrl.includes("\\") || input.requestedUrl.includes("%"))
      throw new Error("Encoded or backslash URL paths are not accepted");
    requested = new URL(input.requestedUrl);
    if (
      requested.protocol !== "https:" ||
      !requested.hostname ||
      requested.username ||
      requested.password ||
      (requested.port !== "" && requested.port !== "443") ||
      requested.hash ||
      requested.pathname.includes("%") ||
      requested.pathname.includes("\\") ||
      requested.search ||
      containsAsciiControlCharacter(requested.pathname)
    ) {
      throw new Error("Unsafe XOSOMB request URL");
    }
  } catch {
    return validationFailure([
      issue(
        "INVALID_XOSOMB_REQUEST_URL",
        "requestedUrl",
        "Requested XOSOMB URL must use HTTPS, standard port 443, contain no credentials, and have no fragment.",
      ),
    ]);
  }
  const authorizationOrigin =
    typeof record.canonicalOrigin === "string" ? record.canonicalOrigin : "";
  const pathPrefixes = record.allowedPathPrefixes as string[];
  const isAllowedPath = pathPrefixes.some(
    (prefix) =>
      requested.pathname === prefix.replace(/\/$/, "") ||
      requested.pathname.startsWith(
        prefix.endsWith("/") ? prefix : prefix + "/",
      ),
  );

  if (
    source.authority !== "official_regional_council" ||
    source.sourceFamily !== "official_regional"
  ) {
    issues.push(
      issue(
        "XOSOMB_SOURCE_NOT_OFFICIAL_REGIONAL",
        "sourceRegistry",
        "XOSOMB must resolve to an approved official regional council source.",
      ),
    );
  }
  if (source.accessPolicy === "unknown") {
    issues.push(
      issue(
        "XOSOMB_SOURCE_ACCESS_POLICY_UNKNOWN",
        "sourceRegistry.accessPolicy",
        "Unknown access policy blocks automated acquisition.",
      ),
    );
  }
  if (source.publisherId !== record.publisherId)
    issues.push(
      issue(
        "XOSOMB_PUBLISHER_ID_MISMATCH",
        "publisherId",
        "Authorization publisher must match the approved source registry entry.",
      ),
    );
  if (
    authorizationOrigin !== canonical.origin ||
    requested.origin !== canonical.origin
  ) {
    issues.push(
      issue(
        "XOSOMB_ORIGIN_NOT_AUTHORIZED",
        "requestedUrl",
        "Requested URL and authorization origin must exactly match the approved registry canonical origin.",
      ),
    );
  }
  if (!isAllowedPath)
    issues.push(
      issue(
        "XOSOMB_PATH_NOT_AUTHORIZED",
        "requestedUrl",
        "Requested URL is outside the explicitly authorized path prefixes.",
      ),
    );
  if (
    input.requestedMethod !== "GET" ||
    !(record.allowedMethods as string[]).includes(input.requestedMethod)
  ) {
    issues.push(
      issue(
        "XOSOMB_METHOD_NOT_AUTHORIZED",
        "requestedMethod",
        "Requested method is not authorized.",
      ),
    );
  }
  if (
    input.requestedMediaType !== "text/html" ||
    !(record.allowedMediaTypes as string[]).includes(input.requestedMediaType)
  ) {
    issues.push(
      issue(
        "XOSOMB_MEDIA_TYPE_NOT_AUTHORIZED",
        "requestedMediaType",
        "Requested media type is not authorized.",
      ),
    );
  }
  if (
    (record.effectiveFrom as string) > input.asOfDate ||
    (record.effectiveTo !== undefined &&
      input.asOfDate > (record.effectiveTo as string))
  ) {
    issues.push(
      issue(
        "XOSOMB_CAPTURE_AUTHORIZATION_OUT_OF_DATE",
        "effectiveFrom",
        "Authorization is not effective for the requested capture date.",
      ),
    );
  }
  if (issues.length) return validationFailure(issues);
  return validationSuccess(value as XosombCaptureAuthorization);
}

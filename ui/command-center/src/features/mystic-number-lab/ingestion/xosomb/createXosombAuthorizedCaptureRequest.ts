import type { LotterySourceEvidenceRecord } from "../../contracts/LotterySourceEvidenceContracts";
import type { LotterySourceRegistryEntry } from "../../contracts/LotterySourceRegistryContracts";
import type {
  XosombAuthorizedCaptureRequest,
  XosombCaptureAuthorizationBinding,
} from "../../contracts/XosombAuthorizedCaptureContracts";
import {
  XOSOMB_CAPTURE_PARSER_ID,
  XOSOMB_CAPTURE_PARSER_VERSION,
} from "../../contracts/XosombAuthorizedCaptureContracts";
import type { XosombCaptureAuthorization } from "../../contracts/XosombCaptureAuthorizationContracts";
import {
  validationFailure,
  type ValidationIssue,
  type ValidationResult,
} from "../../validation/ValidationIssue";
import { validateXosombAuthorizedCaptureRequest } from "../../validation/validateXosombAuthorizedCapture";
import { validateXosombCaptureAuthorization } from "../../validation/validateXosombCaptureAuthorization";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const OFFSET_TIMESTAMP =
  /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function issue(code: string, path: string, message: string): ValidationIssue {
  return { code, path, message, severity: "error" };
}

function isCalendarDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function safeCanonicalOrigin(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      url.username ||
      url.password ||
      (url.port !== "" && url.port !== "443") ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

function containsAsciiControlCharacter(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 0x20 || code === 0x7f) return true;
  }
  return false;
}

function safeRequestedPath(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !value.includes("?") &&
    !value.includes("#") &&
    !value.includes("%") &&
    !containsAsciiControlCharacter(value) &&
    !value.split("/").some((segment) => segment === "." || segment === "..")
  );
}

export interface CreateXosombAuthorizedCaptureRequestInput {
  readonly authorization: unknown;
  readonly sourceRegistryEntries: readonly LotterySourceRegistryEntry[];
  readonly sourceEvidenceRecords: readonly LotterySourceEvidenceRecord[];
  readonly requestId: string;
  readonly requestedBy: string;
  /** Timezone-aware timestamp. Its local calendar date is used for authorization evaluation. */
  readonly requestedAt: string;
  readonly drawDate: string;
  /** Path only; origin, publisher, source identity and parser profile are derived and pinned. */
  readonly requestedPath: string;
}

/**
 * Creates an XOSOMB request only after the authorization, registry and exact
 * permission-evidence snapshot have passed the existing authorization gates.
 * This factory is pure: it performs no network, storage or scheduling action.
 */
export function createXosombAuthorizedCaptureRequest(
  input: CreateXosombAuthorizedCaptureRequestInput,
): ValidationResult<XosombAuthorizedCaptureRequest> {
  if (!input || typeof input !== "object") {
    return validationFailure([
      issue(
        "INVALID_XOSOMB_FACTORY_INPUT",
        "$",
        "Factory input must be an object.",
      ),
    ]);
  }
  const issues: ValidationIssue[] = [];
  if (typeof input.requestId !== "string" || !ID.test(input.requestId))
    issues.push(
      issue(
        "INVALID_XOSOMB_FACTORY_REQUEST_ID",
        "requestId",
        "requestId must be a stable identifier.",
      ),
    );
  if (typeof input.requestedBy !== "string" || !ID.test(input.requestedBy))
    issues.push(
      issue(
        "INVALID_XOSOMB_FACTORY_REQUESTED_BY",
        "requestedBy",
        "requestedBy must be a stable identifier.",
      ),
    );
  if (
    typeof input.requestedAt !== "string" ||
    !OFFSET_TIMESTAMP.test(input.requestedAt) ||
    !Number.isFinite(Date.parse(input.requestedAt))
  ) {
    issues.push(
      issue(
        "INVALID_XOSOMB_FACTORY_REQUESTED_AT",
        "requestedAt",
        "requestedAt must be a real timezone-aware timestamp.",
      ),
    );
  }
  if (!isCalendarDate(input.drawDate))
    issues.push(
      issue(
        "INVALID_XOSOMB_FACTORY_DRAW_DATE",
        "drawDate",
        "drawDate must be a real YYYY-MM-DD date.",
      ),
    );
  if (!safeRequestedPath(input.requestedPath))
    issues.push(
      issue(
        "INVALID_XOSOMB_FACTORY_PATH",
        "requestedPath",
        "requestedPath must be a safe absolute path without authority, query, fragment or dot segments.",
      ),
    );
  if (
    !input.authorization ||
    typeof input.authorization !== "object" ||
    Array.isArray(input.authorization)
  ) {
    issues.push(
      issue(
        "XOSOMB_CAPTURE_AUTHORIZATION_NOT_OBJECT",
        "authorization",
        "An authorization record is required.",
      ),
    );
  }
  if (issues.length) return validationFailure(issues);

  const authorization = input.authorization as XosombCaptureAuthorization;
  const origin = safeCanonicalOrigin(authorization.canonicalOrigin);
  if (!origin) {
    return validationFailure([
      issue(
        "INVALID_XOSOMB_AUTHORIZATION_ORIGIN",
        "authorization.canonicalOrigin",
        "Authorization must declare a bare HTTPS origin on the standard port.",
      ),
    ]);
  }

  const requestedAt = input.requestedAt;
  const asOfDate = requestedAt.slice(0, 10);
  if (!isCalendarDate(asOfDate)) {
    return validationFailure([
      issue(
        "INVALID_XOSOMB_FACTORY_REQUEST_DATE",
        "requestedAt",
        "requestedAt must contain a real local calendar date.",
      ),
    ]);
  }

  let sourceUrl: string;
  try {
    const url = new URL(input.requestedPath, origin);
    if (
      url.origin !== origin ||
      url.pathname !== input.requestedPath ||
      url.search ||
      url.hash
    ) {
      return validationFailure([
        issue(
          "INVALID_XOSOMB_FACTORY_PATH",
          "requestedPath",
          "requestedPath must resolve without changing path or origin.",
        ),
      ]);
    }
    sourceUrl = url.toString();
  } catch {
    return validationFailure([
      issue(
        "INVALID_XOSOMB_FACTORY_PATH",
        "requestedPath",
        "requestedPath could not be resolved against the approved authorization origin.",
      ),
    ]);
  }

  const authorizationResult = validateXosombCaptureAuthorization({
    authorization: input.authorization,
    sourceRegistryEntries: input.sourceRegistryEntries,
    sourceEvidenceRecords: input.sourceEvidenceRecords,
    asOfDate,
    requestedUrl: sourceUrl,
    requestedMethod: "GET",
    requestedMediaType: "text/html",
  });
  if (!authorizationResult.valid) {
    return validationFailure(
      authorizationResult.issues.map((item) => ({
        ...item,
        path: "authorization." + item.path,
      })),
    );
  }

  const approvedAuthorization = authorizationResult.value;
  const permissionEvidence = approvedAuthorization.permissionEvidence;
  const frozenPermissionEvidence = Object.freeze({
    sourceId: permissionEvidence.sourceId,
    sourceRecordId: permissionEvidence.sourceRecordId,
    contentHash: permissionEvidence.contentHash,
  });
  const frozenBinding: XosombCaptureAuthorizationBinding = Object.freeze({
    authorizationId: approvedAuthorization.authorizationId,
    permissionEvidence: frozenPermissionEvidence,
  });

  const request: XosombAuthorizedCaptureRequest = {
    schemaVersion: 1,
    requestId: input.requestId,
    sourceId: "xosomb-candidate",
    publisherId: approvedAuthorization.publisherId,
    authority: "official_regional_council",
    sourceUrl,
    requestedBy: input.requestedBy,
    requestedAt,
    purpose: "draw_result",
    targetType: "draw_result",
    targetId: "xsmb-" + input.drawDate,
    expectedMediaTypes: Object.freeze(["text/html"]),
    captureKind: "draw_result",
    lotteryTypeId: "xsmb",
    drawDate: input.drawDate,
    parserId: XOSOMB_CAPTURE_PARSER_ID,
    parserVersion: XOSOMB_CAPTURE_PARSER_VERSION,
    authorizationBinding: frozenBinding,
  };

  Object.freeze(request);

  return validateXosombAuthorizedCaptureRequest({
    request,
    authorization: input.authorization,
    sourceRegistryEntries: input.sourceRegistryEntries,
    sourceEvidenceRecords: input.sourceEvidenceRecords,
    asOfDate,
  });
}

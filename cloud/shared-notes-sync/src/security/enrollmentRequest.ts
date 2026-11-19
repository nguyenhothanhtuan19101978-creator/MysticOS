import {
  canonicalizeBootstrapEnrollmentProof,
  canonicalizePairEnrollmentProof,
  enrollmentDeviceFingerprintSha256,
  enrollmentRequestHash,
  verifyEnrollmentProofSignature,
} from "./enrollmentProof";
import { parseStrictJson } from "./strictJson";

export const MAX_ENROLLMENT_REQUEST_BODY_BYTES = 4 * 1024;

export type EnrollmentRequestKind = "bootstrap" | "pair";

export interface ValidatedBootstrapEnrollmentRequest {
  readonly kind: "bootstrap";
  readonly requestId: string;
  readonly requestHash: string;
  readonly deviceLabel: string;
  readonly bootstrapCode: string;
  readonly signingKeyId: string;
  readonly signingPublicJwk: JsonWebKey;
  readonly ecdhKeyId: string;
  readonly ecdhPublicJwk: JsonWebKey;
  readonly proofSignature: string;
  readonly fingerprintSha256: string;
}

export interface ValidatedPairEnrollmentRequest {
  readonly kind: "pair";
  readonly requestId: string;
  readonly requestHash: string;
  readonly pairingSessionId: string;
  readonly pairingNonce: string;
  readonly deviceLabel: string;
  readonly pairingCode: string;
  readonly signingKeyId: string;
  readonly signingPublicJwk: JsonWebKey;
  readonly ecdhKeyId: string;
  readonly ecdhPublicJwk: JsonWebKey;
  readonly proofSignature: string;
  readonly fingerprintSha256: string;
}

export type ValidatedEnrollmentRequest =
  | ValidatedBootstrapEnrollmentRequest
  | ValidatedPairEnrollmentRequest;

export class EnrollmentRequestInputError extends Error {
  constructor(
    readonly code: "UNSUPPORTED_MEDIA_TYPE" | "REQUEST_TOO_LARGE" | "INVALID_JSON" | "INVALID_ENROLLMENT_REQUEST",
    message: string,
    readonly status: 400 | 413 | 415,
  ) {
    super(message);
    this.name = "EnrollmentRequestInputError";
  }
}

function invalid(message: string): never {
  throw new EnrollmentRequestInputError("INVALID_ENROLLMENT_REQUEST", message, 400);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, required: readonly string[], optional: readonly string[] = []): boolean {
  const allowed = new Set([...required, ...optional]);
  const keys = Object.keys(value);
  return required.every(key => Object.prototype.hasOwnProperty.call(value, key)) &&
    keys.every(key => allowed.has(key));
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== "string") invalid(`${field} must be a string.`);
  return value;
}

function parsePublicJwk(value: unknown, expectedKeyOps: readonly string[], field: string): JsonWebKey {
  if (!isRecord(value)) invalid(`${field} must be a strict public P-256 JWK.`);
  const keyOps = value.key_ops;
  if (!hasExactKeys(value, ["kty", "crv", "x", "y"], ["ext", "key_ops"]) ||
      value.kty !== "EC" || value.crv !== "P-256" ||
      typeof value.x !== "string" || typeof value.y !== "string" ||
      (value.ext !== undefined && value.ext !== true) ||
      (keyOps !== undefined &&
        (!Array.isArray(keyOps) || keyOps.length !== expectedKeyOps.length ||
          expectedKeyOps.some((operation, index) => keyOps[index] !== operation)))) {
    invalid(`${field} must be a strict public P-256 JWK.`);
  }
  // Rebuild the object so no unrecognized or transport-only members can flow downstream.
  return { kty: "EC", crv: "P-256", x: value.x, y: value.y };
}

async function readBoundedBody(request: Request): Promise<string> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new EnrollmentRequestInputError("UNSUPPORTED_MEDIA_TYPE", "Content-Type must be application/json.", 415);
  }
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null &&
      (!/^(?:0|[1-9]\d*)$/.test(declaredLength) ||
        !Number.isSafeInteger(Number(declaredLength)) ||
        Number(declaredLength) > MAX_ENROLLMENT_REQUEST_BODY_BYTES)) {
    throw new EnrollmentRequestInputError("REQUEST_TOO_LARGE", "Enrollment request body exceeds the 4 KiB limit or has an invalid Content-Length.", 413);
  }
  if (!request.body) invalid("Enrollment request body is required.");

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_ENROLLMENT_REQUEST_BODY_BYTES) {
        await reader.cancel();
        throw new EnrollmentRequestInputError("REQUEST_TOO_LARGE", "Enrollment request body exceeds the 4 KiB limit.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new EnrollmentRequestInputError("INVALID_JSON", "Enrollment request body must be valid UTF-8 JSON.", 400);
  }
}

function parseDocument(source: string): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = parseStrictJson(source);
  } catch {
    throw new EnrollmentRequestInputError("INVALID_JSON", "Enrollment request body must be strict JSON without duplicate keys.", 400);
  }
  if (!isRecord(parsed)) invalid("Enrollment request body must be a JSON object.");
  return parsed;
}

export async function parseAndVerifyEnrollmentRequest(
  request: Request,
  kind: EnrollmentRequestKind,
): Promise<ValidatedEnrollmentRequest> {
  if (request.method !== "POST") invalid("Enrollment requests must use POST.");
  const body = parseDocument(await readBoundedBody(request));

  if (kind === "bootstrap") {
    if (!hasExactKeys(body, [
      "schemaVersion", "bootstrapCode", "requestId", "deviceLabel",
      "signingKeyId", "signingPublicJwk", "ecdhKeyId", "ecdhPublicJwk", "proofSignature",
    ]) || body.schemaVersion !== 1) {
      invalid("Bootstrap request does not match the exact schema version 1.");
    }
    const input = {
      requestId: requireString(body.requestId, "requestId"),
      deviceLabel: requireString(body.deviceLabel, "deviceLabel"),
      bootstrapCode: requireString(body.bootstrapCode, "bootstrapCode"),
      signingKeyId: requireString(body.signingKeyId, "signingKeyId"),
      signingPublicJwk: parsePublicJwk(body.signingPublicJwk, ["verify"], "signingPublicJwk"),
      ecdhKeyId: requireString(body.ecdhKeyId, "ecdhKeyId"),
      ecdhPublicJwk: parsePublicJwk(body.ecdhPublicJwk, [], "ecdhPublicJwk"),
    };
    const proofSignature = requireString(body.proofSignature, "proofSignature");
    const canonical = await canonicalizeBootstrapEnrollmentProof(input);
    if (!await verifyEnrollmentProofSignature(canonical, input.signingPublicJwk, proofSignature)) {
      invalid("Bootstrap proof signature is invalid.");
    }
    return {
      kind, ...input, proofSignature,
      requestHash: await enrollmentRequestHash(canonical),
      fingerprintSha256: await enrollmentDeviceFingerprintSha256(input.signingPublicJwk, input.ecdhPublicJwk),
    };
  }

  if (!hasExactKeys(body, [
    "schemaVersion", "pairingSessionId", "pairingCode", "pairingNonce", "pairingRequestId",
    "deviceLabel", "signingKeyId", "signingPublicJwk", "ecdhKeyId", "ecdhPublicJwk", "proofSignature",
  ]) || body.schemaVersion !== 1) {
    invalid("Pair request does not match the exact schema version 1.");
  }
  const input = {
    pairingSessionId: requireString(body.pairingSessionId, "pairingSessionId"),
    pairingNonce: requireString(body.pairingNonce, "pairingNonce"),
    pairingRequestId: requireString(body.pairingRequestId, "pairingRequestId"),
    deviceLabel: requireString(body.deviceLabel, "deviceLabel"),
    pairingCode: requireString(body.pairingCode, "pairingCode"),
    signingKeyId: requireString(body.signingKeyId, "signingKeyId"),
    signingPublicJwk: parsePublicJwk(body.signingPublicJwk, ["verify"], "signingPublicJwk"),
    ecdhKeyId: requireString(body.ecdhKeyId, "ecdhKeyId"),
    ecdhPublicJwk: parsePublicJwk(body.ecdhPublicJwk, [], "ecdhPublicJwk"),
  };
  const proofSignature = requireString(body.proofSignature, "proofSignature");
  const canonical = await canonicalizePairEnrollmentProof(input);
  if (!await verifyEnrollmentProofSignature(canonical, input.signingPublicJwk, proofSignature)) {
    invalid("Pair proof signature is invalid.");
  }
  return {
    kind, ...input, proofSignature,
    requestId: input.pairingRequestId,
    requestHash: await enrollmentRequestHash(canonical),
    fingerprintSha256: await enrollmentDeviceFingerprintSha256(input.signingPublicJwk, input.ecdhPublicJwk),
  };
}

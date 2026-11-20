import {
  enrollmentCapabilitySha256,
} from "./enrollmentProof";
import {
  EnrollmentRequestInputError,
  parseAndVerifyEnrollmentRequest,
  type ValidatedBootstrapEnrollmentRequest,
  type ValidatedPairEnrollmentRequest,
} from "./enrollmentRequest";
import {
  commitBootstrapEnrollment,
  commitPairEnrollment,
  EnrollmentCapabilityRejectedError,
  type EnrollmentD1Database,
  type EnrollmentDeviceInput,
  type StoredEnrollmentResult,
} from "./enrollmentStore";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export class EnrollmentProofRejectedError extends Error {
  readonly status = 400;
  readonly code = "ENROLLMENT_PROOF_INVALID";

  constructor() {
    super("Enrollment proof could not be verified.");
    this.name = "EnrollmentProofRejectedError";
  }
}

export interface EnrollmentServiceOptions {
  /** Must come from trusted Hub configuration, never from the request body. */
  readonly hubKeyId: string;
  /** Injectable canonical UTC timestamp for deterministic tests. */
  readonly now?: string;
}

function requireTrustedOptions(options: EnrollmentServiceOptions): string {
  if (!UUID_V4.test(options.hubKeyId)) {
    throw new Error("Trusted Hub key ID is not configured as a UUIDv4.");
  }
  const now = options.now ?? new Date().toISOString();
  const parsed = new Date(now);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== now) {
    throw new Error("Enrollment service timestamp must be canonical UTC ISO-8601 with milliseconds.");
  }
  return now;
}

function deviceFromVerifiedRequest(
  request: ValidatedBootstrapEnrollmentRequest | ValidatedPairEnrollmentRequest,
): EnrollmentDeviceInput {
  return {
    deviceId: globalThis.crypto.randomUUID(),
    deviceLabel: request.deviceLabel,
    signingKeyId: request.signingKeyId,
    signingPublicJwk: request.signingPublicJwk,
    ecdhKeyId: request.ecdhKeyId,
    ecdhPublicJwk: request.ecdhPublicJwk,
    fingerprintSha256: request.fingerprintSha256,
  };
}

async function parseVerifiedRequest(
  request: Request,
  kind: "bootstrap" | "pair",
): Promise<ValidatedBootstrapEnrollmentRequest | ValidatedPairEnrollmentRequest> {
  try {
    return await parseAndVerifyEnrollmentRequest(request, kind);
  } catch (error) {
    if (error instanceof EnrollmentRequestInputError) throw error;
    // Do not leak WebCrypto, parser internals, key material or capability details.
    throw new EnrollmentProofRejectedError();
  }
}

/**
 * Sole orchestration boundary for bootstrap enrollment.
 * Raw HTTP input is parsed and cryptographically verified here; callers cannot
 * supply request hashes, capability hashes, fingerprints or device identities.
 */
export async function processBootstrapEnrollment(
  db: EnrollmentD1Database,
  request: Request,
  options: EnrollmentServiceOptions,
): Promise<StoredEnrollmentResult> {
  const now = requireTrustedOptions(options);
  const verified = await parseVerifiedRequest(request, "bootstrap");
  if (verified.kind !== "bootstrap") throw new EnrollmentProofRejectedError();

  const device = deviceFromVerifiedRequest(verified);
  const tokenHash = await enrollmentCapabilitySha256(
    verified.bootstrapCode,
    "Bootstrap capability",
  );
  const workspaceId = globalThis.crypto.randomUUID();
  const responsePayload = {
    schemaVersion: 1,
    requestId: verified.requestId,
    requestHash: verified.requestHash,
    hubKeyId: options.hubKeyId,
    status: "approved",
    deviceId: device.deviceId,
    workspaceId,
    signingKeyId: device.signingKeyId,
    ecdhKeyId: device.ecdhKeyId,
    fingerprintSha256: device.fingerprintSha256,
    committedAt: now,
    approvalReceiptId: globalThis.crypto.randomUUID(),
  };

  return commitBootstrapEnrollment(db, {
    requestId: verified.requestId,
    requestHash: verified.requestHash,
    tokenHash,
    workspaceId,
    device,
    responsePayload,
    now,
  });
}

/**
 * Sole orchestration boundary for pairing enrollment.
 * Workspace ownership is read from D1, never accepted from the client.
 * The commit statement rechecks session, capability hashes, expiry, creator
 * approval and device limits atomically before persisting the pending device.
 */
export async function processPairEnrollment(
  db: EnrollmentD1Database,
  request: Request,
  options: EnrollmentServiceOptions,
): Promise<StoredEnrollmentResult> {
  const now = requireTrustedOptions(options);
  const verified = await parseVerifiedRequest(request, "pair");
  if (verified.kind !== "pair") throw new EnrollmentProofRejectedError();

  const pairingCodeHash = await enrollmentCapabilitySha256(
    verified.pairingCode,
    "Pairing capability",
  );
  const pairingNonceHash = await enrollmentCapabilitySha256(
    verified.pairingNonce,
    "Pairing nonce",
  );
  const session = await db.prepare(
    "SELECT workspace_id FROM device_pairing_sessions WHERE session_id = ? LIMIT 1",
  ).bind(verified.pairingSessionId).first<{ workspace_id: string }>();
  if (!session?.workspace_id) throw new EnrollmentCapabilityRejectedError();

  const device = deviceFromVerifiedRequest(verified);
  const responsePayload = {
    schemaVersion: 1,
    requestId: verified.requestId,
    requestHash: verified.requestHash,
    hubKeyId: options.hubKeyId,
    status: "pending",
    deviceId: device.deviceId,
    workspaceId: session.workspace_id,
    signingKeyId: device.signingKeyId,
    ecdhKeyId: device.ecdhKeyId,
    fingerprintSha256: device.fingerprintSha256,
    committedAt: now,
  };

  return commitPairEnrollment(db, {
    requestId: verified.requestId,
    requestHash: verified.requestHash,
    pairingSessionId: verified.pairingSessionId,
    pairingCodeHash,
    pairingNonceHash,
    workspaceId: session.workspace_id,
    device,
    responsePayload,
    now,
  });
}

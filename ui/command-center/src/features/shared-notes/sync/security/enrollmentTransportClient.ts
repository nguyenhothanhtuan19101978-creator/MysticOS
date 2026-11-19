import {
  buildBootstrapEnrollmentRequest,
  buildPairEnrollmentRequest,
  type BuiltEnrollmentRequest
} from "./enrollmentProof";
import type { SharedNotesDeviceKeyRepository } from "../../local/sharedNotesDeviceKeyRepository";
import type { SharedNotesEnrollmentRequestRepository } from "../../local/sharedNotesEnrollmentRequestRepository";
import type { SharedNotesEnrollmentCoordinator } from "./enrollmentCoordinator";

const MAX_RESPONSE_BYTES = 16 * 1024;
const ALLOWED_PATHS = new Set(["/v1/workspaces/bootstrap", "/v1/devices/pair"]);

export interface VerifiedHubEnrollmentResponse {
  readonly schemaVersion: 1;
  readonly requestId: string;
  readonly requestHash: string;
  readonly status: "pending" | "approved";
  readonly deviceId: string;
  readonly workspaceId: string;
  readonly signingKeyId: string;
  readonly ecdhKeyId: string;
  /** Required for bootstrap approval; consumed by the existing signed receipt coordinator. */
  readonly approvalReceipt?: unknown;
}

export interface EnrollmentResponseVerificationContext {
  readonly requestId: string;
  readonly requestHash: string;
  readonly requestKind: "bootstrap" | "pair";
  readonly expectedStatus: "pending" | "approved";
  readonly signingKeyId: string;
  readonly ecdhKeyId: string;
}

export interface EnrollmentTransportOptions {
  readonly hubOrigin: string;
  readonly deviceKeys: Pick<SharedNotesDeviceKeyRepository,
    "getOrCreateLocalIdentity" | "getSigningKey" | "getEcdhKey" | "sign">;
  readonly requests: Pick<SharedNotesEnrollmentRequestRepository,
    "get" | "prepare" | "assertExactRetry" | "markOutcomeUnknown" | "recordPending">;
  readonly verifyResponse: (
    value: unknown,
    context: EnrollmentResponseVerificationContext
  ) => Promise<VerifiedHubEnrollmentResponse>;
  readonly coordinator?: Pick<SharedNotesEnrollmentCoordinator, "acceptApprovalReceipt">;
  readonly fetcher?: typeof fetch;
  readonly timeoutMs?: number;
}

export interface BootstrapEnrollmentInput {
  readonly requestId: string;
  /** Supplied ephemerally; never persisted by this client or request repository. */
  readonly bootstrapCode: string;
  readonly deviceLabel: string;
}

export interface PairEnrollmentInput {
  readonly pairingRequestId: string;
  readonly pairingSessionId: string;
  readonly pairingNonce: string;
  /** Supplied ephemerally; never persisted by this client or request repository. */
  readonly pairingCode: string;
  readonly deviceLabel: string;
}

export interface EnrollmentTransportResult {
  readonly requestId: string;
  readonly requestHash: string;
  readonly status: "pending" | "approved";
  readonly deviceId: string;
  readonly workspaceId: string;
}

export class EnrollmentTransportError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "EnrollmentTransportError";
    this.status = status;
  }
}

function ownedArrayBuffer(value: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(value.byteLength);
  copy.set(value);
  return copy.buffer;
}

function validateOrigin(value: string): string {
  let url: URL;
  try { url = new URL(value); } catch { throw new EnrollmentTransportError("Hub origin is invalid."); }
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" ||
      url.search || url.hash || url.origin !== value.replace(/\/$/, "")) {
    throw new EnrollmentTransportError("Enrollment transport requires an explicit HTTPS origin without path, credentials or query.");
  }
  return url.origin;
}

function validateVerifiedResponse(
  value: VerifiedHubEnrollmentResponse,
  context: EnrollmentResponseVerificationContext
): void {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!value || value.schemaVersion !== 1 ||
      value.requestId !== context.requestId || value.requestHash !== context.requestHash ||
      value.status !== context.expectedStatus ||
      (context.requestKind === "bootstrap" && (value.status !== "approved" || value.approvalReceipt === undefined)) ||
      (context.requestKind === "pair" && (value.status !== "pending" || value.approvalReceipt !== undefined)) ||
      !uuid.test(value.deviceId) || !uuid.test(value.workspaceId) ||
      value.signingKeyId !== context.signingKeyId || value.ecdhKeyId !== context.ecdhKeyId) {
    throw new EnrollmentTransportError("Verified Hub enrollment response does not match the exact local request.");
  }
}

async function readBoundedJson(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    throw new EnrollmentTransportError("Hub enrollment response is not JSON.", response.status);
  }
  const length = response.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > MAX_RESPONSE_BYTES)) {
    throw new EnrollmentTransportError("Hub enrollment response exceeds the 16 KiB limit.", response.status);
  }
  if (!response.body) throw new EnrollmentTransportError("Hub enrollment response body is empty.", response.status);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new EnrollmentTransportError("Hub enrollment response exceeds the 16 KiB limit.", response.status);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
  } catch {
    throw new EnrollmentTransportError("Hub enrollment response JSON is malformed.", response.status);
  }
}

/**
 * Explicitly invoked HTTPS adapter. It never stores capability values or request bodies.
 * A mandatory verifier must authenticate the Hub response before local identity changes.
 */
export class SharedNotesEnrollmentTransportClient {
  private readonly origin: string;
  private readonly deviceKeys: EnrollmentTransportOptions["deviceKeys"];
  private readonly requests: EnrollmentTransportOptions["requests"];
  private readonly verifyResponse: EnrollmentTransportOptions["verifyResponse"];
  private readonly coordinator?: EnrollmentTransportOptions["coordinator"];
  private readonly fetcher: typeof fetch;
  private readonly timeoutMs: number;

  constructor(options: EnrollmentTransportOptions) {
    this.origin = validateOrigin(options.hubOrigin);
    this.deviceKeys = options.deviceKeys;
    this.requests = options.requests;
    this.verifyResponse = options.verifyResponse;
    this.coordinator = options.coordinator;
    this.fetcher = options.fetcher ?? globalThis.fetch.bind(globalThis);
    this.timeoutMs = options.timeoutMs ?? 15_000;
    if (!Number.isSafeInteger(this.timeoutMs) || this.timeoutMs < 1_000 || this.timeoutMs > 60_000) {
      throw new EnrollmentTransportError("Enrollment timeout must be between 1 and 60 seconds.");
    }
  }

  private async assertIdentityCanRetry(
    identity: Awaited<ReturnType<EnrollmentTransportOptions["deviceKeys"]["getOrCreateLocalIdentity"]>>,
    requestId: string,
    kind: "bootstrap" | "pair"
  ): Promise<boolean> {
    if (identity.enrollmentState === "unpaired") return false;
    const approvedBootstrapReplay = identity.enrollmentState === "approved" && kind === "bootstrap";
    if (identity.enrollmentState !== "pending" && !approvedBootstrapReplay) {
      throw new EnrollmentTransportError("Enrollment requires an unpaired identity or its exact pending/approved bootstrap request.");
    }
    const existing = await this.requests.get(requestId);
    if (!existing || existing.kind !== kind || existing.localDeviceId !== identity.localDeviceId ||
        existing.signingKeyId !== identity.signingKeyId || existing.ecdhKeyId !== identity.ecdhKeyId ||
        existing.hubDeviceId !== identity.hubDeviceId || existing.workspaceId !== identity.workspaceId ||
        !["pending", "cancel-requested"].includes(existing.state)) {
      throw new EnrollmentTransportError("An enrolled identity may retry only its exact matching request.");
    }
    return approvedBootstrapReplay;
  }

  async submitBootstrap(input: BootstrapEnrollmentInput): Promise<EnrollmentTransportResult> {
    const identity = await this.deviceKeys.getOrCreateLocalIdentity();
    const alreadyApproved = await this.assertIdentityCanRetry(identity, input.requestId, "bootstrap");
    const [signing, ecdh] = await Promise.all([
      this.deviceKeys.getSigningKey(), this.deviceKeys.getEcdhKey()
    ]);
    if (!signing || !ecdh || signing.keyId !== identity.signingKeyId || ecdh.keyId !== identity.ecdhKeyId) {
      throw new EnrollmentTransportError("Local signing/ECDH keys do not match the stable device identity.");
    }
    const built = await buildBootstrapEnrollmentRequest({
      requestId: input.requestId,
      bootstrapCode: input.bootstrapCode,
      deviceLabel: input.deviceLabel,
      signingKeyId: signing.keyId,
      signingPublicJwk: signing.publicJwk,
      ecdhKeyId: ecdh.keyId,
      ecdhPublicJwk: ecdh.publicJwk,
      sign: canonical => this.deviceKeys.sign(canonical)
    });
    return this.send(built, "bootstrap", signing.keyId, ecdh.keyId, identity.localDeviceId, "approved", alreadyApproved);
  }

  async submitPair(input: PairEnrollmentInput): Promise<EnrollmentTransportResult> {
    const identity = await this.deviceKeys.getOrCreateLocalIdentity();
    await this.assertIdentityCanRetry(identity, input.pairingRequestId, "pair");
    const [signing, ecdh] = await Promise.all([
      this.deviceKeys.getSigningKey(), this.deviceKeys.getEcdhKey()
    ]);
    if (!signing || !ecdh || signing.keyId !== identity.signingKeyId || ecdh.keyId !== identity.ecdhKeyId) {
      throw new EnrollmentTransportError("Local signing/ECDH keys do not match the stable device identity.");
    }
    const built = await buildPairEnrollmentRequest({
      pairingRequestId: input.pairingRequestId,
      pairingSessionId: input.pairingSessionId,
      pairingNonce: input.pairingNonce,
      pairingCode: input.pairingCode,
      deviceLabel: input.deviceLabel,
      signingKeyId: signing.keyId,
      signingPublicJwk: signing.publicJwk,
      ecdhKeyId: ecdh.keyId,
      ecdhPublicJwk: ecdh.publicJwk,
      sign: canonical => this.deviceKeys.sign(canonical)
    });
    return this.send(built, "pair", signing.keyId, ecdh.keyId, identity.localDeviceId, "pending");
  }

  private async send(
    built: BuiltEnrollmentRequest,
    kind: "bootstrap" | "pair",
    signingKeyId: string,
    ecdhKeyId: string,
    localDeviceId: string,
    expectedStatus: "pending" | "approved",
    alreadyApproved = false
  ): Promise<EnrollmentTransportResult> {
    if (!ALLOWED_PATHS.has(built.path)) {
      throw new EnrollmentTransportError("Enrollment request path is not allowlisted.");
    }
    const existing = await this.requests.get(built.requestId);
    if (existing) {
      if (existing.kind !== kind || existing.localDeviceId !== localDeviceId ||
          existing.signingKeyId !== signingKeyId || existing.ecdhKeyId !== ecdhKeyId) {
        throw new EnrollmentTransportError("Request ID is already bound to another enrollment kind or local device key set.");
      }
      await this.requests.assertExactRetry(built.requestId, built.requestHash);
    } else {
      await this.requests.prepare({
        requestId: built.requestId, requestHash: built.requestHash, kind
      });
      await this.requests.assertExactRetry(built.requestId, built.requestHash);
    }

    const context: EnrollmentResponseVerificationContext = {
      requestId: built.requestId,
      requestHash: built.requestHash,
      requestKind: kind,
      expectedStatus,
      signingKeyId,
      ecdhKeyId
    };
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    let response: Response;
    try {
      response = await this.fetcher(new URL(built.path, this.origin), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: ownedArrayBuffer(built.body),
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        referrerPolicy: "no-referrer",
        signal: controller.signal
      });
    } catch {
      clearTimeout(timeout);
      await this.markUnknownIfRetryable(built.requestId, built.requestHash);
      throw new EnrollmentTransportError("Enrollment request outcome is unknown; retry with the same request ID, capability and canonical fields.");
    }

    try {
      if (response.status >= 500) {
        await this.markUnknownIfRetryable(built.requestId, built.requestHash);
        throw new EnrollmentTransportError("Hub returned a server error; enrollment outcome is unknown and must be retried exactly.", response.status);
      }
      if (![200, 201, 202].includes(response.status)) {
        throw new EnrollmentTransportError("Hub rejected the enrollment request; no local terminal state was inferred.", response.status);
      }

      try {
        const raw = await readBoundedJson(response);
        const verified = await this.verifyResponse(raw, context);
        validateVerifiedResponse(verified, context);
        if (!alreadyApproved) {
          await this.requests.recordPending(
            built.requestId, built.requestHash, verified.deviceId, verified.workspaceId
          );
        }
        if (expectedStatus === "approved") {
          if (!this.coordinator || !verified.approvalReceipt) {
            throw new EnrollmentTransportError("Bootstrap approval requires the signed enrollment receipt coordinator.");
          }
          await this.coordinator.acceptApprovalReceipt(verified.approvalReceipt);
        }
        return {
          requestId: built.requestId,
          requestHash: built.requestHash,
          status: verified.status,
          deviceId: verified.deviceId,
          workspaceId: verified.workspaceId
        };
      } catch (error) {
        await this.markUnknownIfRetryable(built.requestId, built.requestHash);
        if (error instanceof EnrollmentTransportError) throw error;
        throw new EnrollmentTransportError("Hub response could not be authenticated or reconciled; local authorization was not granted.");
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  private async markUnknownIfRetryable(requestId: string, requestHash: string): Promise<void> {
    const record = await this.requests.get(requestId);
    if (record && (record.state === "prepared" || record.state === "outcome-unknown")) {
      await this.requests.markOutcomeUnknown(requestId, requestHash);
    }
  }
}

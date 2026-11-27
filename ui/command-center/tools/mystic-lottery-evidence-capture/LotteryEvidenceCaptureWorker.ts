import { createHash } from "node:crypto";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import type { LotteryEvidenceCaptureManifest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";
import { MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";
import { validateLotteryEvidenceCapturePair } from "../../src/features/mystic-number-lab/validation/validateLotteryEvidenceCapturePair.js";
import { validateLotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/validation/validateLotteryEvidenceCapture.js";
import { validateLotteryEvidenceCaptureHttpsUrl } from "./LotteryEvidenceCaptureNetworkPolicy.js";

export interface LotteryEvidenceCaptureHttpResponse {
  readonly status: number;
  readonly finalUrl: string;
  readonly redirectChain: readonly string[];
  readonly headers: Readonly<Record<string, string | undefined>>;
  /** Exact response entity bytes. The transport must not decode, normalize or transcode them. */
  readonly body: Uint8Array;
}

export interface LotteryEvidenceCaptureTransportPolicy {
  readonly maxResponseBytes: number;
  readonly maxRedirects: typeof MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS;
  readonly timeoutMs: number;
}

/**
 * A transport implementation is security-critical. It MUST:
 * - resolve and pin public destination IPs for each hop (preventing DNS rebinding);
 * - reject loopback, private, link-local, multicast, reserved and otherwise non-public IPs;
 * - manually follow HTTPS redirects and revalidate every destination;
 * - enforce the byte limit while streaming, plus the timeout and redirect limit;
 * - return the exact response entity bytes without text decoding or normalization.
 *
 * The worker deliberately does not provide a permissive default transport.
 */
export interface LotteryEvidenceCaptureTransport {
  capture(
    request: LotteryEvidenceCaptureRequest,
    policy: LotteryEvidenceCaptureTransportPolicy,
  ): Promise<LotteryEvidenceCaptureHttpResponse>;
}

export interface LotteryEvidenceCaptureImmutableStore {
  /** Must atomically create an immutable object, never overwrite an existing key. */
  putIfAbsent(input: {
    readonly key: string;
    readonly bytes: Uint8Array;
    readonly contentHash: string;
  }): Promise<{ readonly storageKey: string }>;
}

export interface LotteryEvidenceCaptureAuditSink {
  /**
   * Must durably append once per idempotencyKey. Repeating the same key and
   * identical event must return successfully without adding a duplicate;
   * reusing the key with a different event must fail. Implementations must
   * not offer update/delete operations.
   */
  append(event: {
    readonly idempotencyKey: string;
    readonly eventType: "lottery.evidence_capture.stored";
    readonly occurredAt: string;
    readonly requestId: string;
    readonly captureId: string;
    readonly sourceRecordId: string;
    readonly contentHash: string;
    readonly storageKey: string;
    readonly manifest: LotteryEvidenceCaptureManifest;
  }): Promise<void>;
}

export interface LotteryEvidenceCaptureWorkerOptions {
  readonly transport: LotteryEvidenceCaptureTransport;
  readonly store: LotteryEvidenceCaptureImmutableStore;
  readonly audit: LotteryEvidenceCaptureAuditSink;
  readonly maxResponseBytes: number;
  readonly timeoutMs: number;
  readonly workerVersion: string;
  readonly policyVersion: string;
  readonly createCaptureId: () => string;
  readonly now: () => Date;
}

export interface LotteryEvidenceCaptureWorkerResult {
  readonly manifest: LotteryEvidenceCaptureManifest;
  readonly storageKey: string;
}

export class LotteryEvidenceCaptureWorker {
  private readonly options: LotteryEvidenceCaptureWorkerOptions;

  constructor(options: LotteryEvidenceCaptureWorkerOptions) {
    this.options = options;
    if (!Number.isSafeInteger(options.maxResponseBytes) || options.maxResponseBytes < 1) {
      throw new Error("maxResponseBytes must be a positive safe integer");
    }
    if (!Number.isSafeInteger(options.timeoutMs) || options.timeoutMs < 1) {
      throw new Error("timeoutMs must be a positive safe integer");
    }
    if (!/^[a-z0-9][a-z0-9._-]{0,99}$/i.test(options.workerVersion)) {
      throw new Error("workerVersion must be a stable identifier");
    }
    if (!/^[a-z0-9][a-z0-9._-]{0,99}$/i.test(options.policyVersion)) {
      throw new Error("policyVersion must be a stable identifier");
    }
  }

  async capture(requestValue: unknown): Promise<LotteryEvidenceCaptureWorkerResult> {
    const requestResult = validateLotteryEvidenceCaptureRequest(requestValue);
    if (requestResult.valid === false) {
      throw new Error("Invalid evidence capture request: " + requestResult.issues.map(issue => issue.code).join(", "));
    }
    const request = requestResult.value;
    const requestUrlPolicy = validateLotteryEvidenceCaptureHttpsUrl(request.sourceUrl);
    if (requestUrlPolicy.valid === false) {
      throw new Error("Evidence request destination rejected: " + requestUrlPolicy.reason);
    }

    const response = await this.options.transport.capture(request, {
      maxResponseBytes: this.options.maxResponseBytes,
      maxRedirects: MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS,
      timeoutMs: this.options.timeoutMs,
    });

    if (!Number.isInteger(response.status) || response.status < 200 || response.status >= 300) {
      throw new Error("Evidence source did not return a successful HTTP response");
    }
    if (!ArrayBuffer.isView(response.body) || response.body.BYTES_PER_ELEMENT !== 1 || response.body.byteLength < 1) {
      throw new Error("Evidence source returned an empty or invalid byte payload");
    }
    if (response.body.byteLength > this.options.maxResponseBytes) {
      throw new Error("Evidence response exceeded the configured byte limit");
    }
    if (!Array.isArray(response.redirectChain) ||
        response.redirectChain.length > MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS) {
      throw new Error("Evidence source exceeded the redirect limit");
    }

    const finalUrlPolicy = validateLotteryEvidenceCaptureHttpsUrl(response.finalUrl);
    if (finalUrlPolicy.valid === false) {
      throw new Error("Evidence response final URL rejected: " + finalUrlPolicy.reason);
    }
    const redirectChain = [...response.redirectChain];
    for (const destination of redirectChain) {
      const redirectPolicy = validateLotteryEvidenceCaptureHttpsUrl(destination);
      if (redirectPolicy.valid === false) {
        throw new Error("Evidence redirect destination rejected: " + redirectPolicy.reason);
      }
    }
    const expectedFinalUrl = redirectChain.length ? redirectChain[redirectChain.length - 1] : request.sourceUrl;
    if (response.finalUrl !== expectedFinalUrl) {
      throw new Error("Evidence response final URL does not match its redirect chain");
    }

    const headers = new Map<string, string | undefined>();
    for (const [key, value] of Object.entries(response.headers)) headers.set(key.toLowerCase(), value);
    const mediaType = (headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (!mediaType || !request.expectedMediaTypes.some(value => value.toLowerCase() === mediaType)) {
      throw new Error("Evidence response media type was not authorized by the request");
    }

    const bytes = Uint8Array.from(response.body);
    const digest = createHash("sha256").update(bytes).digest("hex");
    const contentHash = "sha256:" + digest;
    const capturedAt = this.options.now().toISOString();
    const captureId = this.options.createCaptureId();
    const sourceRecordId = "sha256-" + digest;
    const etag = headers.get("etag");
    const lastModified = headers.get("last-modified");

    const manifest: LotteryEvidenceCaptureManifest = {
      schemaVersion: 1,
      captureId,
      requestId: request.requestId,
      sourceId: request.sourceId,
      sourceRecordId,
      publisherId: request.publisherId,
      declaredAuthority: request.authority,
      requestedUrl: request.sourceUrl,
      finalUrl: response.finalUrl,
      redirectChain,
      capturedAt,
      httpStatus: response.status,
      mediaType,
      contentLengthBytes: bytes.byteLength,
      contentHash,
      ...(etag ? { etag } : {}),
      ...(lastModified ? { lastModified } : {}),
      captureWorkerVersion: this.options.workerVersion,
      capturePolicyVersion: this.options.policyVersion,
      reviewStatus: "pending_review",
    };

    const pairResult = validateLotteryEvidenceCapturePair(request, manifest);
    if (pairResult.valid === false) {
      throw new Error("Generated capture manifest failed validation: " + pairResult.issues.map(issue => issue.code).join(", "));
    }

    const expectedStorageKey = "sha256/" + digest.slice(0, 2) + "/" + digest;
    const stored = await this.options.store.putIfAbsent({
      key: expectedStorageKey,
      bytes,
      contentHash,
    });
    const storageKey = stored && typeof stored.storageKey === "string" ? stored.storageKey : "";
    if (!storageKey.trim()) {
      throw new Error("Immutable evidence store returned an invalid storage key");
    }

    await this.options.audit.append({
      idempotencyKey: captureId,
      eventType: "lottery.evidence_capture.stored",
      occurredAt: capturedAt,
      requestId: request.requestId,
      captureId,
      sourceRecordId,
      contentHash,
      storageKey,
      manifest,
    });

    return { manifest, storageKey };
  }
}

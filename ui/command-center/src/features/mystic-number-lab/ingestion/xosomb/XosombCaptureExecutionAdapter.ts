import { createHash } from "node:crypto";
import { MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS } from "../../contracts/LotteryEvidenceCaptureManifestContracts";
import type {
  XosombCaptureExecutionAdapterOptions,
  XosombCaptureExecutionInput,
  XosombCaptureExecutionResult,
} from "../../contracts/XosombCaptureExecutionContracts";
import { XosombCaptureExecutionError } from "../../contracts/XosombCaptureExecutionContracts";
import type { XosombAuthorizedCaptureManifest } from "../../contracts/XosombAuthorizedCaptureContracts";
import {
  validateXosombAuthorizedCaptureManifest,
  validateXosombAuthorizedCaptureRequest,
} from "../../validation/validateXosombAuthorizedCapture";
import { validateXosombCaptureAuthorization } from "../../validation/validateXosombCaptureAuthorization";
import { getXosombAuthorizationEvaluationDate } from "./XosombCaptureClock";
import { assertLotteryEvidenceCaptureQuiescenceDependencyGraph } from "../../../../../tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureQuiescenceBootstrap.js";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;

function headerValue(
  headers: Readonly<Record<string, string | undefined>>,
  name: string,
): string | undefined {
  const key = Object.keys(headers).find(
    (candidate) => candidate.toLowerCase() === name,
  );
  return key === undefined ? undefined : headers[key];
}

/** Cross-realm safe check: instanceof Uint8Array fails across Node/jsdom realms. */
function isUint8Array(value: unknown): value is Uint8Array {
  return (
    value !== null &&
    typeof value === "object" &&
    Object.prototype.toString.call(value) === "[object Uint8Array]" &&
    ArrayBuffer.isView(value) &&
    (value as Uint8Array).BYTES_PER_ELEMENT === 1
  );
}

function authorizationAllows(
  destinationUrl: string,
  input: XosombCaptureExecutionInput,
): boolean {
  const result = validateXosombCaptureAuthorization({
    authorization: input.authorization,
    sourceRegistryEntries: input.sourceRegistryEntries,
    sourceEvidenceRecords: input.sourceEvidenceRecords,
    asOfDate: input.asOfDate,
    requestedUrl: destinationUrl,
    requestedMethod: "GET",
    requestedMediaType: "text/html",
  });
  return result.valid;
}

function fail(code: string, message: string): never {
  throw new XosombCaptureExecutionError(code, message);
}

function deepFreeze<T>(value: T, seen = new WeakSet<object>()): T {
  if (!value || typeof value !== "object") return value;
  const objectValue = value as unknown as object;
  if (seen.has(objectValue)) return value;
  seen.add(objectValue);
  for (const child of Object.values(objectValue)) deepFreeze(child, seen);
  return Object.freeze(value);
}

function immutableJsonSnapshot<T>(value: T): T {
  try {
    return deepFreeze(JSON.parse(JSON.stringify(value)) as T);
  } catch {
    fail(
      "XOSOMB_EXECUTION_INPUT_NOT_SERIALIZABLE",
      "Authorization, registry and evidence inputs must be plain serializable records.",
    );
  }
}

/**
 * Isolated XOSOMB execution core. It does not use the AZ24 worker, create
 * network clients, schedule work, or approve a source. Transport and immutable
 * storage are injected so tests can exercise the complete flow offline.
 *
 * Durable attempt leasing, retry/recovery orchestration and audit delivery are
 * intentionally outside this adapter and remain prerequisites for production.
 */
export class XosombCaptureExecutionAdapter {
  private readonly options: XosombCaptureExecutionAdapterOptions;

  constructor(options: XosombCaptureExecutionAdapterOptions) {
    this.options = options;
    assertLotteryEvidenceCaptureQuiescenceDependencyGraph([options.dependency]);
    if (
      !Number.isSafeInteger(options.maxResponseBytes) ||
      options.maxResponseBytes < 1
    ) {
      throw new Error("maxResponseBytes must be a positive safe integer");
    }
    if (
      !Number.isSafeInteger(options.maxRedirects) ||
      options.maxRedirects < 0 ||
      options.maxRedirects > MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS
    ) {
      throw new Error(
        "maxRedirects must be between zero and the shared capture redirect limit",
      );
    }
    if (!Number.isSafeInteger(options.timeoutMs) || options.timeoutMs < 1) {
      throw new Error("timeoutMs must be a positive safe integer");
    }
    if (!ID.test(options.workerVersion) || !ID.test(options.policyVersion)) {
      throw new Error(
        "workerVersion and policyVersion must be stable identifiers",
      );
    }
    if (typeof options.now !== "function")
      throw new Error("now must be a clock function");
    if (typeof options.validateResolvedAddresses !== "function") {
      throw new Error(
        "validateResolvedAddresses must be wired to the shared DNS/IP network policy",
      );
    }
  }

  async execute(
    input: XosombCaptureExecutionInput,
  ): Promise<XosombCaptureExecutionResult> {
    const coordinator = this.options.dependency.coordinator;
    const parent = coordinator.getCurrentOperationSnapshot();
    if (
      !parent ||
      parent.operationKind !== "xosomb.capture" ||
      !parent.participantIds.includes("capture.xosomb.direct")
    ) {
      fail(
        "XOSOMB_EXECUTION_SCOPE_REQUIRED",
        "XOSOMB adapter execution is permitted only inside its owning Worker operation.",
      );
    }
    if (!input || typeof input !== "object")
      fail(
        "INVALID_XOSOMB_EXECUTION_INPUT",
        "Execution input must be an object.",
      );
    if (typeof input.captureId !== "string" || !ID.test(input.captureId)) {
      fail(
        "INVALID_XOSOMB_CAPTURE_ID",
        "captureId must be a stable identifier.",
      );
    }

    const requestSnapshot = immutableJsonSnapshot(input.request);
    let trustedAsOfDate: string;
    try {
      trustedAsOfDate = getXosombAuthorizationEvaluationDate(
        (requestSnapshot as Record<string, unknown>).requestedAt,
        this.options.now(),
      );
    } catch (error) {
      fail(
        "XOSOMB_CAPTURE_CLOCK_REJECTED",
        error instanceof Error
          ? error.message
          : "Unable to evaluate authorization date.",
      );
    }
    if (input.asOfDate !== trustedAsOfDate) {
      fail(
        "XOSOMB_CAPTURE_DATE_NOT_CURRENT",
        "Authorization must be evaluated against the trusted current date in the XOSOMB source timezone.",
      );
    }
    const authorizationSnapshot = immutableJsonSnapshot(input.authorization);
    const sourceRegistryEntries = immutableJsonSnapshot(
      input.sourceRegistryEntries,
    );
    const sourceEvidenceRecords = immutableJsonSnapshot(
      input.sourceEvidenceRecords,
    );
    const validationInput = {
      request: requestSnapshot,
      authorization: authorizationSnapshot,
      sourceRegistryEntries,
      sourceEvidenceRecords,
      asOfDate: input.asOfDate,
    };
    const requestResult =
      validateXosombAuthorizedCaptureRequest(validationInput);
    if (!requestResult.valid) {
      fail(
        "XOSOMB_CAPTURE_REQUEST_REJECTED",
        "Authorized XOSOMB request rejected: " +
          requestResult.issues.map((item) => item.code).join(", "),
      );
    }
    const request = immutableJsonSnapshot(requestResult.value);
    const requestUrl = new URL(request.sourceUrl);
    const authorizationInput: XosombCaptureExecutionInput = {
      ...input,
      authorization: authorizationSnapshot,
      sourceRegistryEntries,
      sourceEvidenceRecords,
    };
    const authorizeRedirect = (destinationUrl: string): boolean =>
      typeof destinationUrl === "string" &&
      authorizationAllows(destinationUrl, authorizationInput);

    const response = await this.options.transport.capture(request, {
      maxResponseBytes: this.options.maxResponseBytes,
      maxRedirects: this.options.maxRedirects,
      timeoutMs: this.options.timeoutMs,
      allowedOrigin: requestUrl.origin,
      authorizeRedirect,
      validateResolvedAddresses: this.options.validateResolvedAddresses,
    });

    if (!response || typeof response !== "object" || Array.isArray(response)) {
      fail(
        "XOSOMB_RESPONSE_SHAPE_INVALID",
        "Transport must return a response object.",
      );
    }
    if (
      !response.headers ||
      typeof response.headers !== "object" ||
      Array.isArray(response.headers)
    ) {
      fail(
        "XOSOMB_RESPONSE_HEADERS_INVALID",
        "Transport must return a response header record.",
      );
    }
    if (
      !Number.isInteger(response.status) ||
      response.status < 200 ||
      response.status >= 300
    ) {
      fail(
        "XOSOMB_HTTP_STATUS_REJECTED",
        "Only successful 2xx responses may produce evidence.",
      );
    }
    if (!isUint8Array(response.body) || response.body.byteLength < 1) {
      fail(
        "XOSOMB_RESPONSE_BYTES_INVALID",
        "Transport must return a non-empty Uint8Array of exact response bytes.",
      );
    }
    if (response.body.byteLength > this.options.maxResponseBytes) {
      fail(
        "XOSOMB_RESPONSE_TOO_LARGE",
        "Response exceeded the configured byte limit.",
      );
    }
    if (
      !Array.isArray(response.redirectChain) ||
      response.redirectChain.length > this.options.maxRedirects
    ) {
      fail(
        "XOSOMB_REDIRECT_LIMIT_EXCEEDED",
        "Response redirect chain exceeded the configured limit.",
      );
    }

    const seenDestinations = new Set<string>([request.sourceUrl]);
    for (const destination of response.redirectChain) {
      if (
        typeof destination !== "string" ||
        seenDestinations.has(destination) ||
        !authorizeRedirect(destination)
      ) {
        fail(
          "XOSOMB_REDIRECT_NOT_AUTHORIZED",
          "Every redirect must be unique and remain inside the exact approved origin and path scope.",
        );
      }
      seenDestinations.add(destination);
    }
    if (
      typeof response.finalUrl !== "string" ||
      !authorizeRedirect(response.finalUrl)
    ) {
      fail(
        "XOSOMB_FINAL_URL_NOT_AUTHORIZED",
        "Final response URL is outside the approved origin or path scope.",
      );
    }
    const expectedFinalUrl = response.redirectChain.length
      ? response.redirectChain[response.redirectChain.length - 1]
      : request.sourceUrl;
    if (response.finalUrl !== expectedFinalUrl) {
      fail(
        "XOSOMB_FINAL_URL_CHAIN_MISMATCH",
        "finalUrl must equal the last redirect destination, or the request URL when there were no redirects.",
      );
    }

    const expectedHopUrls = [request.sourceUrl, ...response.redirectChain];
    if (
      !Array.isArray(response.transportTrace) ||
      response.transportTrace.length !== expectedHopUrls.length
    ) {
      fail(
        "XOSOMB_TRANSPORT_TRACE_INVALID",
        "Transport must provide exactly one DNS/connection receipt for the initial request and every redirect hop.",
      );
    }
    for (let index = 0; index < expectedHopUrls.length; index += 1) {
      const hop = response.transportTrace[index];
      if (
        !hop ||
        typeof hop !== "object" ||
        hop.url !== expectedHopUrls[index] ||
        !Array.isArray(hop.resolvedAddresses) ||
        hop.resolvedAddresses.length === 0 ||
        !hop.resolvedAddresses.every(
          (address) => typeof address === "string",
        ) ||
        typeof hop.connectedAddress !== "string"
      ) {
        fail(
          "XOSOMB_TRANSPORT_TRACE_INVALID",
          "Transport hop receipt is malformed or does not match the redirect sequence.",
        );
      }
      let addressesValid = false;
      let connectedAddressValid = false;
      try {
        addressesValid = this.options.validateResolvedAddresses(
          hop.resolvedAddresses,
        );
        connectedAddressValid = this.options.validateResolvedAddresses([
          hop.connectedAddress,
        ]);
      } catch {
        fail(
          "XOSOMB_TRANSPORT_TRACE_INVALID",
          "Transport hop receipt contains invalid address data.",
        );
      }
      if (
        !addressesValid ||
        !hop.resolvedAddresses.includes(hop.connectedAddress) ||
        !connectedAddressValid
      ) {
        fail(
          "XOSOMB_TRANSPORT_ADDRESS_REJECTED",
          "Every hop must use an address from its complete validated public DNS answer set.",
        );
      }
    }

    const contentType = (headerValue(response.headers, "content-type") ?? "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    if (contentType !== "text/html") {
      fail(
        "XOSOMB_MEDIA_TYPE_REJECTED",
        "XOSOMB capture only accepts text/html response bodies.",
      );
    }
    const contentEncoding = (
      headerValue(response.headers, "content-encoding") ?? "identity"
    )
      .trim()
      .toLowerCase();
    if (contentEncoding !== "" && contentEncoding !== "identity") {
      fail(
        "XOSOMB_CONTENT_ENCODING_REJECTED",
        "Transport must provide unencoded HTML entity bytes; compressed content encodings are not accepted.",
      );
    }
    const contentLength = headerValue(response.headers, "content-length");
    if (
      contentLength !== undefined &&
      (!/^\d+$/.test(contentLength) ||
        Number(contentLength) !== response.body.byteLength)
    ) {
      fail(
        "XOSOMB_CONTENT_LENGTH_MISMATCH",
        "Declared Content-Length does not match the exact response byte length.",
      );
    }

    // Copy the exact view window; do not accidentally include bytes outside byteOffset/byteLength.
    const bytes = Uint8Array.from(response.body as Uint8Array);
    const digest = createHash("sha256").update(bytes).digest("hex");
    const contentHash = "sha256:" + digest;
    const sourceRecordId = "sha256-" + digest;
    const capturedAtDate = this.options.now();
    if (
      !(capturedAtDate instanceof Date) ||
      !Number.isFinite(capturedAtDate.getTime())
    ) {
      fail(
        "XOSOMB_CAPTURE_CLOCK_INVALID",
        "Capture clock returned an invalid date.",
      );
    }

    const binding = request.authorizationBinding;
    const manifest: XosombAuthorizedCaptureManifest = Object.freeze({
      schemaVersion: 1,
      captureId: input.captureId,
      requestId: request.requestId,
      sourceId: request.sourceId,
      sourceRecordId,
      publisherId: request.publisherId,
      declaredAuthority: "official_regional_council",
      requestedUrl: request.sourceUrl,
      finalUrl: response.finalUrl,
      redirectChain: Object.freeze([...response.redirectChain]),
      capturedAt: capturedAtDate.toISOString(),
      httpStatus: response.status,
      mediaType: "text/html",
      contentLengthBytes: bytes.byteLength,
      contentHash,
      ...(headerValue(response.headers, "etag")
        ? { etag: headerValue(response.headers, "etag") }
        : {}),
      ...(headerValue(response.headers, "last-modified")
        ? { lastModified: headerValue(response.headers, "last-modified") }
        : {}),
      captureWorkerVersion: this.options.workerVersion,
      capturePolicyVersion: this.options.policyVersion,
      reviewStatus: "pending_review",
      authorizationBinding: Object.freeze({
        authorizationId: binding.authorizationId,
        permissionEvidence: Object.freeze({ ...binding.permissionEvidence }),
      }),
      xosombDrawResultContext: Object.freeze({
        captureKind: "draw_result",
        lotteryTypeId: "xsmb",
        drawDate: request.drawDate,
        parserId: request.parserId,
        parserVersion: request.parserVersion,
      }),
    });

    const manifestResult = validateXosombAuthorizedCaptureManifest({
      request,
      manifest,
      authorization: authorizationSnapshot,
      sourceRegistryEntries,
      sourceEvidenceRecords,
      asOfDate: input.asOfDate,
    });
    if (!manifestResult.valid) {
      fail(
        "XOSOMB_GENERATED_MANIFEST_REJECTED",
        "Generated manifest failed validation: " +
          manifestResult.issues.map((item) => item.code).join(", "),
      );
    }

    const storageKey = "sha256/" + digest.slice(0, 2) + "/" + digest;
    const storedStorageKey = await coordinator.runParticipant(
      "object.publish",
      async () => {
        const stored = await this.options.store.putIfAbsent({
          key: storageKey,
          bytes,
          contentHash,
          manifest,
        });
        if (!stored || stored.storageKey !== storageKey) {
          fail(
            "XOSOMB_IMMUTABLE_STORE_KEY_MISMATCH",
            "Immutable store did not confirm the content-addressed storage key.",
          );
        }
        return stored.storageKey;
      },
    );

    return Object.freeze({ manifest, storageKey: storedStorageKey });
  }
}

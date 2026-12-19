import type {
  RealityProofAttestedResult,
  RealityProofChallenge,
} from "./RealityProofAttestationService.js";
import { isEvidenceRuntimeSnapshot } from "./RealityProofAttestation.js";

const DEFAULT_BASE_URL = "http://127.0.0.1:5174/__mysticos/reality-proof";
const MAX_RESPONSE_BYTES = 12 * 1024 * 1024;

export interface HttpRealityProofAttestationExchangeOptions {
  readonly baseUrl?: string;
  readonly accessToken: string;
  readonly requestTimeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseChallenge(value: unknown): RealityProofChallenge {
  if (
    !isRecord(value) ||
    value.kind !== "MYSTICOS_REALITY_PROOF_CHALLENGE" ||
    value.version !== 1 ||
    typeof value.nonce !== "string" ||
    value.nonce.trim().length === 0 ||
    value.nonce.length > 256 ||
    typeof value.targetUrl !== "string" ||
    typeof value.expiresAt !== "string"
  ) {
    throw new Error("Reality Proof verifier returned an invalid challenge");
  }

  return value as unknown as RealityProofChallenge;
}

function parseAttestedResult(value: unknown): RealityProofAttestedResult {
  if (
    !isRecord(value) ||
    !isRecord(value.artifact) ||
    value.artifact.kind !== "BROWSER_REALITY_PROOF_ARTIFACT" ||
    !isEvidenceRuntimeSnapshot(value.runtimeObservation) ||
    !isRecord(value.screenshot) ||
    typeof value.screenshot.imageData !== "string" ||
    value.screenshot.mimeType !== "image/png" ||
    typeof value.screenshot.url !== "string" ||
    typeof value.screenshot.title !== "string" ||
    typeof value.screenshot.capturedAt !== "string" ||
    !isRecord(value.screenshot.viewport) ||
    typeof value.screenshot.viewport.width !== "number" ||
    typeof value.screenshot.viewport.height !== "number" ||
    !isRecord(value.attestation) ||
    !isRecord(value.attestation.payload) ||
    value.attestation.payload.kind !== "MYSTICOS_REALITY_PROOF_ATTESTATION" ||
    value.attestation.payload.version !== 3 ||
    typeof value.attestation.payload.screenshotDigest !== "string" ||
    !/^[a-f0-9]{64}$/i.test(value.attestation.payload.screenshotDigest) ||
    typeof value.attestation.payload.runtimeObservationDigest !== "string" ||
    !/^[a-f0-9]{64}$/i.test(
      value.attestation.payload.runtimeObservationDigest,
    ) ||
    typeof value.attestation.signature !== "string"
  ) {
    throw new Error(
      "Reality Proof verifier returned an invalid attestation envelope",
    );
  }

  return value as unknown as RealityProofAttestedResult;
}

async function readBoundedText(response: Response): Promise<string> {
  if (!response.body) {
    throw new Error("Reality Proof verifier returned an empty response");
  }

  const declaredLength = response.headers.get("content-length");
  if (declaredLength !== null) {
    const length = Number(declaredLength);
    if (
      !Number.isSafeInteger(length) ||
      length < 0 ||
      length > MAX_RESPONSE_BYTES
    ) {
      await response.body.cancel();
      throw new Error(
        "Reality Proof verifier response exceeded the size limit",
      );
    }
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;

      totalBytes += part.value.byteLength;
      if (totalBytes > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new Error(
          "Reality Proof verifier response exceeded the size limit",
        );
      }

      chunks.push(part.value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/**
 * Node/server-side transport to the separate Reality Proof verifier.
 * Never bundle this module into browser code: it holds the verifier bearer
 * token and calls authenticated endpoints.
 */
export class HttpRealityProofAttestationExchange {
  private readonly baseUrl: string;
  private readonly accessToken: string;
  private readonly requestTimeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: HttpRealityProofAttestationExchangeOptions) {
    const accessToken = options.accessToken.trim();
    if (accessToken.length < 32) {
      throw new Error(
        "Reality Proof verifier access token must be at least 32 characters",
      );
    }

    const requestTimeoutMs = options.requestTimeoutMs ?? 45_000;
    if (
      !Number.isSafeInteger(requestTimeoutMs) ||
      requestTimeoutMs < 1_000 ||
      requestTimeoutMs > 120_000
    ) {
      throw new Error(
        "Reality Proof verifier timeout must be between 1000 and 120000 ms",
      );
    }

    let base: URL;
    try {
      base = new URL(
        options.baseUrl ??
          process.env.MYSTICOS_REALITY_VERIFIER_URL ??
          DEFAULT_BASE_URL,
      );
    } catch {
      throw new Error("Reality Proof verifier URL is invalid");
    }

    const pathname = base.pathname.replace(/\/+$/, "");
    if (
      !["http:", "https:"].includes(base.protocol) ||
      base.username.length > 0 ||
      base.password.length > 0 ||
      base.search.length > 0 ||
      base.hash.length > 0 ||
      pathname !== "/__mysticos/reality-proof"
    ) {
      throw new Error(
        "Reality Proof verifier URL must use the fixed verifier endpoint without credentials, query, or fragment",
      );
    }

    const host = base.hostname.toLowerCase();
    const loopbackHosts = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);
    if (base.protocol === "http:" && !loopbackHosts.has(host)) {
      throw new Error("Remote Reality Proof verifier endpoints require HTTPS");
    }

    base.pathname = pathname;
    this.baseUrl = base.href.replace(/\/+$/, "");
    this.accessToken = accessToken;
    this.requestTimeoutMs = requestTimeoutMs;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async issueChallenge(): Promise<RealityProofChallenge> {
    const response = await this.post("/challenge");
    return parseChallenge(response);
  }

  async captureAndAttest(nonce: string): Promise<RealityProofAttestedResult> {
    if (
      typeof nonce !== "string" ||
      nonce.trim().length === 0 ||
      nonce.length > 256
    ) {
      throw new Error("Reality Proof challenge nonce is malformed");
    }

    const response = await this.post("/attest", { nonce });
    return parseAttestedResult(response);
  }

  private async post(
    path: "/challenge" | "/attest",
    body?: { readonly nonce: string },
  ): Promise<unknown> {
    let response: Response;
    try {
      response = await this.fetchImpl(
        new URL(path.slice(1), this.baseUrl + "/"),
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            Accept: "application/json",
            "Cache-Control": "no-store",
            ...(body ? { "Content-Type": "application/json" } : {}),
          },
          ...(body ? { body: JSON.stringify(body) } : {}),
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(this.requestTimeoutMs),
        },
      );
    } catch {
      throw new Error("Reality Proof verifier request failed");
    }

    const expectedStatus = path === "/challenge" ? 201 : 200;
    if (!response.ok || response.status !== expectedStatus) {
      try {
        await response.body?.cancel();
      } catch {
        // Ignore cleanup errors; never surface remote body text.
      }
      throw new Error(
        `Reality Proof verifier request returned HTTP ${response.status}`,
      );
    }

    const contentType =
      response.headers.get("content-type")?.toLowerCase() ?? "";
    if (contentType.split(";")[0].trim() !== "application/json") {
      try {
        await response.body?.cancel();
      } catch {
        // Ignore cleanup errors; never surface remote body text.
      }
      throw new Error("Reality Proof verifier response was not JSON");
    }

    let text: string;
    try {
      text = await readBoundedText(response);
      return JSON.parse(text) as unknown;
    } catch {
      throw new Error(
        "Reality Proof verifier returned malformed or oversized JSON",
      );
    }
  }
}

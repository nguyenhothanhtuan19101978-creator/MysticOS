import type { CouncilBicanhRealityProofVerificationProvider } from "./CouncilBicanhRealityProofVerificationProvider.js";
import type { DurableRealityProofVerification } from "./DurableRealityProofVerificationContract.js";

export interface HttpCouncilBicanhRealityProofVerificationProviderOptions {
  readonly endpoint?: string;
  readonly requestTimeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
}

const MAX_RESPONSE_BYTES = 64 * 1024;

async function readBoundedJson(response: Response): Promise<unknown> {
  if (!response.body) {
    throw new Error("Reality Proof endpoint returned an empty response.");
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
        "Reality Proof verification response exceeded the size limit.",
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
          "Reality Proof verification response exceeded the size limit.",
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

  try {
    return JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    ) as unknown;
  } catch {
    throw new Error("Reality Proof endpoint returned malformed JSON.");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseVerification(
  value: unknown,
): DurableRealityProofVerification | null {
  if (value === null) return null;

  if (
    !isRecord(value) ||
    value.kind !== "DURABLE_REALITY_PROOF_VERIFICATION" ||
    typeof value.verified !== "boolean" ||
    typeof value.integrityValid !== "boolean" ||
    typeof value.proofValid !== "boolean" ||
    typeof value.targetUrlValid !== "boolean" ||
    typeof value.fingerprint !== "string" ||
    !/^[a-f0-9]{64}$/i.test(value.fingerprint) ||
    typeof value.expectedFingerprint !== "string" ||
    !/^[a-f0-9]{64}$/i.test(value.expectedFingerprint) ||
    typeof value.verifiedAt !== "string" ||
    !Number.isFinite(Date.parse(value.verifiedAt)) ||
    !Array.isArray(value.reasons) ||
    !value.reasons.every((reason) => typeof reason === "string")
  ) {
    throw new Error("Reality Proof verification response is malformed.");
  }

  if (
    value.verified &&
    (!value.integrityValid ||
      !value.proofValid ||
      !value.targetUrlValid ||
      value.fingerprint.toLowerCase() !==
        value.expectedFingerprint.toLowerCase() ||
      !value.reasons.includes("REALITY_PROOF_ATTESTATION_SIGNATURE_VALID"))
  ) {
    throw new Error(
      "Reality Proof response contains inconsistent verified state.",
    );
  }

  return value as unknown as DurableRealityProofVerification;
}

export class HttpCouncilBicanhRealityProofVerificationProvider implements CouncilBicanhRealityProofVerificationProvider {
  private readonly endpoint: string;
  private readonly requestTimeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(
    options: HttpCouncilBicanhRealityProofVerificationProviderOptions = {},
  ) {
    this.endpoint =
      options.endpoint ?? "/__mysticos/council/reality-proof-verification";
    this.requestTimeoutMs = options.requestTimeoutMs ?? 45_000;
    if (
      !Number.isSafeInteger(this.requestTimeoutMs) ||
      this.requestTimeoutMs < 1_000 ||
      this.requestTimeoutMs > 120_000
    ) {
      throw new Error(
        "Reality Proof browser request timeout must be between 1000 and 120000 ms.",
      );
    }
    this.fetchImpl = options.fetchImpl ?? fetch;

    const endpoint = new URL(this.endpoint, "http://localhost");
    if (
      endpoint.origin !== "http://localhost" ||
      endpoint.search ||
      endpoint.hash ||
      endpoint.pathname !== "/__mysticos/council/reality-proof-verification"
    ) {
      throw new Error(
        "Reality Proof browser endpoint must be a same-origin path.",
      );
    }
  }

  async verify(
    _untrustedResource?: string,
  ): Promise<DurableRealityProofVerification | null> {
    void _untrustedResource;
    const response = await this.fetchImpl(this.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      cache: "no-store",
      credentials: "same-origin",
      redirect: "error",
      signal: AbortSignal.timeout(this.requestTimeoutMs),
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      throw new Error(
        `Reality Proof verification endpoint returned HTTP ${response.status}.`,
      );
    }

    if (
      !(response.headers.get("content-type") ?? "")
        .toLowerCase()
        .startsWith("application/json")
    ) {
      throw new Error("Reality Proof endpoint did not return JSON.");
    }

    return parseVerification(await readBoundedJson(response));
  }
}

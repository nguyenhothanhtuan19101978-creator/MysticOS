import type { CouncilBicanhRealityProofVerificationProvider } from "./CouncilBicanhRealityProofVerificationProvider.js";
import type { DurableRealityProofVerification } from "./DurableRealityProofVerificationContract.js";

export interface HttpCouncilBicanhRealityProofVerificationProviderOptions {
  readonly endpoint?: string;
  readonly fetchImpl?: typeof fetch;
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
  private readonly fetchImpl: typeof fetch;

  constructor(
    options: HttpCouncilBicanhRealityProofVerificationProviderOptions = {},
  ) {
    this.endpoint =
      options.endpoint ?? "/__mysticos/council/reality-proof-verification";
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
    resource: string,
  ): Promise<DurableRealityProofVerification | null> {
    if (typeof resource !== "string" || !resource.trim()) {
      throw new Error("Reality Proof resource is required.");
    }

    const response = await this.fetchImpl(this.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      cache: "no-store",
      credentials: "same-origin",
      redirect: "error",
      body: JSON.stringify({ resource }),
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

    return parseVerification(await response.json());
  }
}

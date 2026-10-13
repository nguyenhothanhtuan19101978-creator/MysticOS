import {
  createHash,
  sign as cryptoSign,
  verify as cryptoVerify,
} from "node:crypto";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";

export interface RealityProofAttestationPayload {
  readonly kind: "MYSTICOS_REALITY_PROOF_ATTESTATION";
  readonly version: 1;
  readonly nonce: string;
  readonly targetUrl: string;
  readonly capturedAt: string;
  readonly artifactDigest: string;
  readonly verifierVersion: string;
}

export interface SignedRealityProofAttestation {
  readonly payload: RealityProofAttestationPayload;
  readonly signature: string;
}

export interface VerifyRealityProofAttestationOptions {
  readonly publicKey: string;
  readonly expectedNonce: string;
  readonly expectedTargetUrl: string;
  readonly maxAgeMs: number;
  readonly nowMs?: number;
  readonly maxFutureSkewMs?: number;
}
/**
 * Runtime capability issued only after successful attestation verification.
 * Trust is established by the private WeakMap, not by this public shape.
 */
export interface RealityProofAttestationVerificationCapability {
  readonly kind: "REALITY_PROOF_ATTESTATION_VERIFICATION_CAPABILITY";
}

const attestationCapabilities = new WeakMap<
  object,
  {
    readonly artifact: BrowserRealityProofArtifact;
    readonly targetUrl: string;
  }
>();

export function verifyRealityProofAttestationCapability(
  artifact: BrowserRealityProofArtifact,
  attestation: SignedRealityProofAttestation,
  options: VerifyRealityProofAttestationOptions,
): RealityProofAttestationVerificationCapability {
  verifyRealityProofAttestation(artifact, attestation, options);

  const capability = Object.freeze({
    kind: "REALITY_PROOF_ATTESTATION_VERIFICATION_CAPABILITY" as const,
  });

  attestationCapabilities.set(capability, {
    artifact,
    targetUrl: options.expectedTargetUrl,
  });

  return capability;
}

export function isRealityProofAttestationCapabilityFor(
  capability: unknown,
  artifact: BrowserRealityProofArtifact,
  targetUrl: string,
): boolean {
  if (typeof capability !== "object" || capability === null) {
    return false;
  }

  const binding = attestationCapabilities.get(capability);

  return (
    binding !== undefined &&
    binding.artifact === artifact &&
    binding.targetUrl === targetUrl
  );
}

/** Stable JSON encoding used only for digest/signature inputs. */
function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "null";
  }

  if (Array.isArray(value)) {
    return `[${value.map((entry) => canonicalJson(entry)).join(",")}]`;
  }

  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
    .join(",")}}`;
}

export function digestRealityProofArtifact(
  artifact: BrowserRealityProofArtifact,
): string {
  return createHash("sha256").update(canonicalJson(artifact)).digest("hex");
}

function signedBytes(payload: RealityProofAttestationPayload): Buffer {
  return Buffer.from(canonicalJson(payload), "utf8");
}

/**
 * Sign only in a trusted Node verifier process. Never ship the private key
 * to browser code or accept a payload signed by an untrusted producer.
 */
export function signRealityProofAttestation(
  artifact: BrowserRealityProofArtifact,
  input: {
    readonly nonce: string;
    readonly targetUrl: string;
    readonly capturedAt?: string;
    readonly verifierVersion: string;
    readonly privateKey: string;
  },
): SignedRealityProofAttestation {
  if (!input.nonce.trim()) {
    throw new Error("Reality Proof attestation nonce is required");
  }
  if (!input.targetUrl.trim() || !input.verifierVersion.trim()) {
    throw new Error(
      "Reality Proof target URL and verifier version are required",
    );
  }
  if (artifact.url !== input.targetUrl) {
    throw new Error(
      "Reality Proof artifact target does not match attestation target",
    );
  }
  if (
    !artifact.valid ||
    !artifact.proof.screenshotPresent ||
    !artifact.proof.pngSignatureValid ||
    !artifact.proof.viewportValid ||
    !artifact.proof.browserRealityReachable ||
    !artifact.proof.evidenceAccepted
  ) {
    throw new Error("Reality Proof artifact has failed proof checks");
  }

  const payload: RealityProofAttestationPayload = {
    kind: "MYSTICOS_REALITY_PROOF_ATTESTATION",
    version: 1,
    nonce: input.nonce,
    targetUrl: input.targetUrl,
    capturedAt: input.capturedAt ?? artifact.capturedAt,
    artifactDigest: digestRealityProofArtifact(artifact),
    verifierVersion: input.verifierVersion,
  };

  const signature = cryptoSign(
    "sha256",
    signedBytes(payload),
    input.privateKey,
  ).toString("base64url");

  return { payload, signature };
}

/**
 * Verify the signature and request binding. Replay protection still requires
 * the caller to atomically consume/store each nonce in durable shared state.
 */
export function verifyRealityProofAttestation(
  artifact: BrowserRealityProofArtifact,
  attestation: SignedRealityProofAttestation,
  options: VerifyRealityProofAttestationOptions,
): true {
  const { payload } = attestation;
  if (
    payload.kind !== "MYSTICOS_REALITY_PROOF_ATTESTATION" ||
    payload.version !== 1 ||
    !payload.nonce ||
    !payload.targetUrl ||
    !payload.verifierVersion ||
    !Number.isFinite(Date.parse(payload.capturedAt))
  ) {
    throw new Error("Reality Proof attestation payload is malformed");
  }

  if (payload.nonce !== options.expectedNonce) {
    throw new Error("Reality Proof attestation nonce mismatch");
  }
  if (
    payload.targetUrl !== options.expectedTargetUrl ||
    artifact.url !== options.expectedTargetUrl
  ) {
    throw new Error("Reality Proof attestation target mismatch");
  }
  if (payload.capturedAt !== artifact.capturedAt) {
    throw new Error("Reality Proof attestation capture timestamp mismatch");
  }
  if (
    !artifact.valid ||
    !artifact.proof.screenshotPresent ||
    !artifact.proof.pngSignatureValid ||
    !artifact.proof.viewportValid ||
    !artifact.proof.browserRealityReachable ||
    !artifact.proof.evidenceAccepted
  ) {
    throw new Error("Reality Proof artifact has failed proof checks");
  }
  if (payload.artifactDigest !== digestRealityProofArtifact(artifact)) {
    throw new Error("Reality Proof artifact digest mismatch");
  }
  if (!Number.isFinite(options.maxAgeMs) || options.maxAgeMs < 0) {
    throw new Error("Reality Proof maximum age must be a non-negative number");
  }

  const nowMs = options.nowMs ?? Date.now();
  const capturedAtMs = Date.parse(payload.capturedAt);
  const maxFutureSkewMs = options.maxFutureSkewMs ?? 5_000;
  const ageMs = nowMs - capturedAtMs;
  if (ageMs > options.maxAgeMs || ageMs < -maxFutureSkewMs) {
    throw new Error("Reality Proof attestation is stale or from the future");
  }

  let signatureValid: boolean;
  try {
    signatureValid = cryptoVerify(
      "sha256",
      signedBytes(payload),
      options.publicKey,
      Buffer.from(attestation.signature, "base64url"),
    );
  } catch {
    throw new Error("Reality Proof attestation signature is invalid");
  }

  if (!signatureValid) {
    throw new Error("Reality Proof attestation signature is invalid");
  }

  return true;
}

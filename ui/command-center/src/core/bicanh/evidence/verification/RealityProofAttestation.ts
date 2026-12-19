import {
  createHash,
  sign as cryptoSign,
  verify as cryptoVerify,
} from "node:crypto";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import type { EvidenceRuntimeSnapshot } from "../runtime/EvidenceRuntimeContract.js";

export const MAX_REALITY_PROOF_PNG_BYTES = 8 * 1024 * 1024;

export interface RealityProofAttestationPayload {
  readonly kind: "MYSTICOS_REALITY_PROOF_ATTESTATION";
  readonly version: 3;
  readonly nonce: string;
  readonly targetUrl: string;
  readonly capturedAt: string;
  readonly artifactDigest: string;
  readonly screenshotDigest: string;
  readonly runtimeObservationDigest: string;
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
  readonly screenshotImageData: string;
  readonly runtimeObservation: EvidenceRuntimeSnapshot;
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

export function isEvidenceRuntimeSnapshot(
  value: unknown,
): value is EvidenceRuntimeSnapshot {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const x = value as Record<string, unknown>;
  const record = (v: unknown): v is Record<string, unknown> =>
    typeof v === "object" && v !== null && !Array.isArray(v);
  if (
    !record(x.source) ||
    !record(x.document) ||
    !record(x.runtime) ||
    !record(x.rendering) ||
    !record(x.health)
  )
    return false;
  const source = x.source,
    doc = x.document,
    runtime = x.runtime,
    rendering = x.rendering,
    health = x.health;
  if (!record(rendering.reality3D)) return false;
  const reality3D = rendering.reality3D;
  return (
    typeof x.capturedAt === "string" &&
    Number.isFinite(Date.parse(x.capturedAt)) &&
    typeof source.url === "string" &&
    source.url.length > 0 &&
    source.url.length <= 4096 &&
    typeof source.route === "string" &&
    source.route.length <= 2048 &&
    typeof source.title === "string" &&
    source.title.length <= 1024 &&
    ["loading", "interactive", "complete"].includes(String(doc.readyState)) &&
    typeof doc.hasBody === "boolean" &&
    Number.isSafeInteger(doc.bodyChildCount) &&
    Number(doc.bodyChildCount) >= 0 &&
    typeof runtime.userAgent === "string" &&
    runtime.userAgent.length <= 1024 &&
    typeof runtime.online === "boolean" &&
    typeof rendering.hasRenderableSurface === "boolean" &&
    typeof reality3D.canvasPresent === "boolean" &&
    typeof reality3D.ready === "boolean" &&
    typeof reality3D.livingScenePresent === "boolean" &&
    Array.isArray(health.errors) &&
    health.errors.length <= 128 &&
    health.errors.every((v) => typeof v === "string" && v.length <= 2048) &&
    Array.isArray(health.warnings) &&
    health.warnings.length <= 128 &&
    health.warnings.every((v) => typeof v === "string" && v.length <= 2048)
  );
}

export function digestRealityProofRuntimeObservation(
  snapshot: EvidenceRuntimeSnapshot,
): string {
  return createHash("sha256").update(canonicalJson(snapshot)).digest("hex");
}

const PNG_CRC_TABLE = new Uint32Array(256);
for (let value = 0; value < PNG_CRC_TABLE.length; value += 1) {
  let crc = value;
  for (let bit = 0; bit < 8; bit += 1) {
    crc = (crc & 1) === 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  }
  PNG_CRC_TABLE[value] = crc >>> 0;
}

function pngCrc32(buffer: Buffer, start: number, end: number): number {
  let crc = 0xffffffff;
  for (let index = start; index < end; index += 1) {
    const tableIndex = (crc ^ (buffer[index] ?? 0)) & 0xff;
    crc = (PNG_CRC_TABLE[tableIndex] ?? 0) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function inspectRealityProofPng(imageData: string): {
  readonly digest: string;
  readonly width: number;
  readonly height: number;
} {
  const prefix = "data:image/png;base64,";
  const maxEncodedLength = Math.ceil(MAX_REALITY_PROOF_PNG_BYTES / 3) * 4;
  if (
    typeof imageData !== "string" ||
    !imageData.startsWith(prefix) ||
    imageData.length > prefix.length + maxEncodedLength
  ) {
    throw new Error("Reality Proof screenshot PNG is malformed or oversized");
  }

  const encoded = imageData.slice(prefix.length);
  if (
    encoded.length === 0 ||
    encoded.length % 4 !== 0 ||
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(
      encoded,
    )
  ) {
    throw new Error("Reality Proof screenshot PNG is malformed");
  }

  const png = Buffer.from(encoded, "base64");
  if (
    png.length < 57 ||
    png.length > MAX_REALITY_PROOF_PNG_BYTES ||
    png.toString("base64") !== encoded ||
    !png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    throw new Error("Reality Proof screenshot PNG is invalid");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let hasHeader = false;
  let hasImageData = false;
  let hasPalette = false;
  let imageDataClosed = false;
  let hasEnd = false;

  while (offset < png.length) {
    if (png.length - offset < 12) {
      throw new Error("Reality Proof screenshot PNG chunk is truncated");
    }

    const chunkLength = png.readUInt32BE(offset);
    const chunkType = png.toString("ascii", offset + 4, offset + 8);
    const dataStart = offset + 8;
    const crcOffset = dataStart + chunkLength;
    const nextOffset = crcOffset + 4;
    if (
      /^[A-Za-z]{4}$/.test(chunkType) &&
      (chunkType.charCodeAt(0) & 0x20) === 0 &&
      !["IHDR", "PLTE", "IDAT", "IEND"].includes(chunkType)
    ) {
      throw new Error(
        "Reality Proof screenshot PNG contains unsupported critical chunk",
      );
    }

    if (
      chunkLength > MAX_REALITY_PROOF_PNG_BYTES ||
      nextOffset > png.length ||
      !/^[A-Za-z]{4}$/.test(chunkType) ||
      png.readUInt32BE(crcOffset) !== pngCrc32(png, offset + 4, crcOffset)
    ) {
      throw new Error("Reality Proof screenshot PNG chunk is invalid");
    }

    if (chunkType === "PLTE") {
      if (hasPalette) {
        throw new Error(
          "Reality Proof screenshot PNG contains multiple PLTE chunks",
        );
      }
      if (hasImageData) {
        throw new Error(
          "Reality Proof screenshot PNG PLTE chunk must precede IDAT",
        );
      }
      if (chunkLength < 3 || chunkLength > 768 || chunkLength % 3 !== 0) {
        throw new Error(
          "Reality Proof screenshot PNG PLTE chunk length is invalid",
        );
      }
      hasPalette = true;
    }
    if (!hasHeader) {
      if (chunkType !== "IHDR" || chunkLength !== 13) {
        throw new Error("Reality Proof screenshot PNG header is invalid");
      }
      width = png.readUInt32BE(dataStart);
      height = png.readUInt32BE(dataStart + 4);
      if (
        width === 0 ||
        height === 0 ||
        (png[dataStart + 8] ?? 0) !== 8 ||
        ![2, 6].includes(png[dataStart + 9] ?? -1) ||
        (png[dataStart + 10] ?? 1) !== 0 ||
        (png[dataStart + 11] ?? 1) !== 0 ||
        (png[dataStart + 12] ?? 1) > 1
      ) {
        throw new Error(
          "Reality Proof screenshot PNG dimensions or format are invalid",
        );
      }
      hasHeader = true;
    } else if (chunkType === "IHDR") {
      throw new Error("Reality Proof screenshot PNG contains multiple headers");
    }

    if (chunkType === "IDAT") {
      if (imageDataClosed || chunkLength === 0) {
        throw new Error("Reality Proof screenshot PNG image data is invalid");
      }
      hasImageData = true;
    } else if (hasImageData && chunkType !== "IEND") {
      imageDataClosed = true;
    }

    if (chunkType === "IEND") {
      if (chunkLength !== 0 || !hasImageData || nextOffset !== png.length) {
        throw new Error("Reality Proof screenshot PNG end marker is invalid");
      }
      hasEnd = true;
      offset = nextOffset;
      break;
    }

    offset = nextOffset;
  }

  if (!hasHeader || !hasImageData || !hasEnd || offset !== png.length) {
    throw new Error("Reality Proof screenshot PNG is incomplete");
  }

  return {
    digest: createHash("sha256").update(png).digest("hex"),
    width,
    height,
  };
}

function screenshotDigestForArtifact(
  artifact: BrowserRealityProofArtifact,
  imageData: string,
): string {
  const screenshot = inspectRealityProofPng(imageData);
  if (
    screenshot.width !== artifact.viewport.width ||
    screenshot.height !== artifact.viewport.height
  ) {
    throw new Error(
      "Reality Proof screenshot dimensions do not match artifact",
    );
  }
  return screenshot.digest;
}

function signedBytes(payload: RealityProofAttestationPayload): Buffer {
  return Buffer.from(canonicalJson(payload), "utf8");
}

/**
 * Sign only in a trusted Node verifier process. The signature binds both the
 * metadata artifact and the exact PNG bytes captured for this request.
 */
export function signRealityProofAttestation(
  artifact: BrowserRealityProofArtifact,
  input: {
    readonly nonce: string;
    readonly targetUrl: string;
    readonly screenshotImageData: string;
    readonly runtimeObservation: EvidenceRuntimeSnapshot;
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

  if (!isEvidenceRuntimeSnapshot(input.runtimeObservation))
    throw new Error("Reality Proof runtime observation is malformed");
  if (
    input.runtimeObservation.source.url !== artifact.url ||
    input.runtimeObservation.source.title !== artifact.title ||
    Date.parse(input.runtimeObservation.capturedAt) <
      Date.parse(artifact.capturedAt)
  )
    throw new Error(
      "Reality Proof runtime observation does not match artifact capture",
    );

  const payload: RealityProofAttestationPayload = {
    kind: "MYSTICOS_REALITY_PROOF_ATTESTATION",
    version: 3,
    nonce: input.nonce,
    targetUrl: input.targetUrl,
    capturedAt: input.capturedAt ?? artifact.capturedAt,
    artifactDigest: digestRealityProofArtifact(artifact),
    screenshotDigest: screenshotDigestForArtifact(
      artifact,
      input.screenshotImageData,
    ),
    runtimeObservationDigest: digestRealityProofRuntimeObservation(
      input.runtimeObservation,
    ),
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
 * Verify the signature, request binding, metadata digest, and the digest of
 * the independently received PNG bytes. Replay protection still requires
 * atomic nonce consumption in durable shared state.
 */
export function verifyRealityProofAttestation(
  artifact: BrowserRealityProofArtifact,
  attestation: SignedRealityProofAttestation,
  options: VerifyRealityProofAttestationOptions,
): true {
  const { payload } = attestation;
  if (
    payload.kind !== "MYSTICOS_REALITY_PROOF_ATTESTATION" ||
    payload.version !== 3 ||
    !payload.nonce ||
    !payload.targetUrl ||
    !/^[a-f0-9]{64}$/i.test(payload.artifactDigest) ||
    !/^[a-f0-9]{64}$/i.test(payload.screenshotDigest) ||
    !/^[a-f0-9]{64}$/i.test(payload.runtimeObservationDigest) ||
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
  if (
    payload.screenshotDigest !==
    screenshotDigestForArtifact(artifact, options.screenshotImageData)
  )
    throw new Error("Reality Proof screenshot digest mismatch");
  if (!isEvidenceRuntimeSnapshot(options.runtimeObservation))
    throw new Error("Reality Proof runtime observation is malformed");
  if (
    options.runtimeObservation.source.url !== artifact.url ||
    options.runtimeObservation.source.title !== artifact.title ||
    Date.parse(options.runtimeObservation.capturedAt) <
      Date.parse(artifact.capturedAt)
  )
    throw new Error(
      "Reality Proof runtime observation does not match artifact capture",
    );
  if (
    payload.runtimeObservationDigest !==
    digestRealityProofRuntimeObservation(options.runtimeObservation)
  )
    throw new Error("Reality Proof runtime observation digest mismatch");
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

import { ecdsaP256DerToP1363 } from "./ecdsaDer";

export const HUB_RECEIPT_SIGNING_PURPOSE =
  "mysticos.shared-notes.enrollment-receipt.v1" as const;
export const HUB_RECEIPT_SIGNING_ALGORITHM = "ECDSA_SHA_256" as const;
export const HUB_RECEIPT_SIGNATURE_ENCODING = "IEEE-P1363" as const;
const MAX_CANONICAL_PAYLOAD_BYTES = 16 * 1024;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface HubReceiptSigningJob {
  readonly jobId: string;
  readonly keyId: string;
  readonly purpose: typeof HUB_RECEIPT_SIGNING_PURPOSE;
  /** Exact canonical UTF-8 payload frozen by the durable signing-job record. */
  readonly canonicalPayload: string;
}

export interface HubReceiptProviderSignRequest {
  readonly jobId: string;
  readonly keyId: string;
  readonly purpose: typeof HUB_RECEIPT_SIGNING_PURPOSE;
  readonly algorithm: typeof HUB_RECEIPT_SIGNING_ALGORITHM;
  readonly message: Uint8Array;
}

export interface HubReceiptProviderSignResult {
  readonly keyId: string;
  readonly algorithm: typeof HUB_RECEIPT_SIGNING_ALGORITHM;
  /** Managed KMS providers commonly return ASN.1 DER ECDSA signatures. */
  readonly signatureDer: Uint8Array;
}

export interface HubReceiptSigningProvider {
  /** Providers should abort in-flight work when this signal fires, when supported by their SDK. */
  sign(request: HubReceiptProviderSignRequest, signal?: AbortSignal): Promise<HubReceiptProviderSignResult>;
}

export interface HubReceiptTrustedKey {
  readonly keyId: string;
  readonly publicJwk: JsonWebKey;
}

export class HubReceiptProviderOutputError extends Error {
  constructor(message = "Hub signing provider returned an invalid signature output.") {
    super(message);
    this.name = "HubReceiptProviderOutputError";
  }
}

export interface HubReceiptSignature {
  readonly jobId: string;
  readonly keyId: string;
  readonly purpose: typeof HUB_RECEIPT_SIGNING_PURPOSE;
  readonly algorithm: typeof HUB_RECEIPT_SIGNING_ALGORITHM;
  readonly encoding: typeof HUB_RECEIPT_SIGNATURE_ENCODING;
  readonly signature: Uint8Array;
}

function validateJob(job: HubReceiptSigningJob, trustedKey: HubReceiptTrustedKey): Uint8Array {
  if (!UUID_V4.test(job.jobId)) {
    throw new Error("Hub signing job ID must be a UUIDv4.");
  }
  if (!job.keyId || job.keyId.length > 128 || job.keyId !== trustedKey.keyId) {
    throw new Error("Hub signing job key ID does not match the trusted key.");
  }
  if (job.purpose !== HUB_RECEIPT_SIGNING_PURPOSE) {
    throw new Error("Hub signing purpose is not permitted.");
  }
  if (typeof job.canonicalPayload !== "string" || job.canonicalPayload.length === 0) {
    throw new Error("Hub receipt payload must be a non-empty canonical UTF-8 string.");
  }
  const message = new TextEncoder().encode(job.canonicalPayload);
  if (message.byteLength > MAX_CANONICAL_PAYLOAD_BYTES) {
    throw new Error("Hub receipt payload exceeds the signing limit.");
  }
  // TextEncoder replaces unpaired UTF-16 surrogates. Reject rather than sign altered bytes.
  if (new TextDecoder("utf-8", { fatal: true }).decode(message) !== job.canonicalPayload) {
    throw new Error("Hub receipt payload is not stable UTF-8.");
  }
  return message;
}

/**
 * Narrow enrollment-receipt signing boundary. It never accepts caller-selected
 * algorithms or purposes, converts provider DER to P1363, and verifies the
 * result against the independently configured public key before returning it.
 */
export async function signHubEnrollmentReceipt(
  job: HubReceiptSigningJob,
  provider: HubReceiptSigningProvider,
  trustedKey: HubReceiptTrustedKey,
): Promise<HubReceiptSignature> {
  const message = validateJob(job, trustedKey);
  const result = await provider.sign({
    jobId: job.jobId,
    keyId: job.keyId,
    purpose: HUB_RECEIPT_SIGNING_PURPOSE,
    algorithm: HUB_RECEIPT_SIGNING_ALGORITHM,
    message,
  });
  if (
    result.keyId !== trustedKey.keyId ||
    result.keyId !== job.keyId ||
    result.algorithm !== HUB_RECEIPT_SIGNING_ALGORITHM ||
    !(result.signatureDer instanceof Uint8Array)
  ) {
    throw new HubReceiptProviderOutputError("Hub signing provider returned mismatched key or algorithm metadata.");
  }

  let signature: Uint8Array;
  try {
    signature = ecdsaP256DerToP1363(result.signatureDer);
  } catch {
    throw new HubReceiptProviderOutputError("Hub signing provider returned a malformed DER signature.");
  }
  let publicKey: CryptoKey;
  try {
    publicKey = await globalThis.crypto.subtle.importKey(
      "jwk",
      trustedKey.publicJwk,
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"],
    );
  } catch {
    throw new Error("Trusted Hub receipt verification key is invalid.");
  }
  let valid: boolean;
  try {
    valid = await globalThis.crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      publicKey,
      signature,
      message,
    );
  } catch {
    throw new HubReceiptProviderOutputError("Hub signing provider output could not be verified.");
  }
  if (!valid) {
    throw new HubReceiptProviderOutputError("Hub signing provider returned an invalid receipt signature.");
  }

  return {
    jobId: job.jobId,
    keyId: trustedKey.keyId,
    purpose: HUB_RECEIPT_SIGNING_PURPOSE,
    algorithm: HUB_RECEIPT_SIGNING_ALGORITHM,
    encoding: HUB_RECEIPT_SIGNATURE_ENCODING,
    signature,
  };
}

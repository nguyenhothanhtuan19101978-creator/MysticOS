import {
  consumeDeviceChallenge,
  type ChallengeD1Database,
} from "./challengeStore";
import {
  verifyDeviceRequestSignature,
  type DeviceRequestCanonicalInput,
} from "./deviceRequestSignature";
import { isDeviceTimestampWithinSkew } from "./requestTimestamp";

export interface AuthenticateDeviceRequestInput {
  deviceId: string;
  method: string;
  pathAndQuery: string;
  timestampUnixSeconds: number;
  challengeId: string;
  nonceBase64Url: string;
  bodySha256Hex: string;
  signatureBase64Url: string;
  now?: Date;
}

/**
 * Authenticates a request against the device public key stored by the Hub.
 * The challenge is consumed only after timestamp and signature verification.
 * The final challenge UPDATE re-checks approval and consumes it atomically.
 */
export async function authenticateDeviceRequest(
  db: ChallengeD1Database,
  input: AuthenticateDeviceRequestInput,
): Promise<boolean> {
  const now = input.now ?? new Date();
  if (!Number.isFinite(now.getTime())) return false;

  if (!isDeviceTimestampWithinSkew(
    input.timestampUnixSeconds,
    Math.floor(now.getTime() / 1000),
  )) return false;

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.deviceId)) {
    return false;
  }

  const device = await db.prepare(
    `SELECT d.signing_public_jwk
    FROM devices d
    INNER JOIN workspaces w ON w.id = d.workspace_id
    WHERE d.id = ?
      AND d.status = 'approved'
      AND w.status = 'active'`,
  ).bind(input.deviceId).first<{ signing_public_jwk: string }>();

  if (!device || typeof device.signing_public_jwk !== "string") return false;

  let publicJwk: JsonWebKey;
  try {
    publicJwk = JSON.parse(device.signing_public_jwk) as JsonWebKey;
  } catch {
    return false;
  }

  const signedRequest: DeviceRequestCanonicalInput = {
    method: input.method,
    pathAndQuery: input.pathAndQuery,
    timestampUnixSeconds: input.timestampUnixSeconds,
    challengeId: input.challengeId,
    nonceBase64Url: input.nonceBase64Url,
    bodySha256Hex: input.bodySha256Hex,
  };

  try {
    const validSignature = await verifyDeviceRequestSignature({
      request: signedRequest,
      publicJwk,
      signatureBase64Url: input.signatureBase64Url,
    });
    if (!validSignature) return false;
  } catch {
    return false;
  }

  return consumeDeviceChallenge(db, {
    challengeId: input.challengeId,
    deviceId: input.deviceId,
    method: input.method,
    pathAndQuery: input.pathAndQuery,
    bodySha256Hex: input.bodySha256Hex,
    nonceBase64Url: input.nonceBase64Url,
    now,
  });
}

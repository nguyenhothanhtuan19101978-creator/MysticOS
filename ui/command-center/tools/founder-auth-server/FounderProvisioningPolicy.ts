import { isAbsolute } from "node:path";

export interface FounderProvisioningMetadata {
  founderId: string;
  deviceFingerprint: string;
}

export function validateFounderProvisioningMetadata(
  value: FounderProvisioningMetadata,
): FounderProvisioningMetadata {
  const { founderId, deviceFingerprint } = value;
  if (
    typeof founderId !== "string" ||
    founderId.length === 0 ||
    founderId.length > 128 ||
    founderId.trim() !== founderId ||
    /[\\u0000-\\u001f\\u007f]/.test(founderId)
  ) {
    throw new Error("Founder ID must be 1–128 printable characters with no surrounding whitespace");
  }
  if (
    typeof deviceFingerprint !== "string" ||
    deviceFingerprint.length === 0 ||
    deviceFingerprint.length > 256 ||
    deviceFingerprint.trim() !== deviceFingerprint ||
    /[\\u0000-\\u001f\\u007f]/.test(deviceFingerprint)
  ) {
    throw new Error("Device fingerprint must be 1–256 printable characters with no surrounding whitespace");
  }
  return { founderId, deviceFingerprint };
}

export function resolveFounderCredentialFilePath(
  configuredPath: string | undefined,
): string {
  if (
    typeof configuredPath !== "string" ||
    configuredPath.length === 0 ||
    !isAbsolute(configuredPath)
  ) {
    throw new Error(
      "Set MYSTICOS_FOUNDER_CREDENTIAL_FILE to an absolute credential-file path",
    );
  }
  return configuredPath;
}

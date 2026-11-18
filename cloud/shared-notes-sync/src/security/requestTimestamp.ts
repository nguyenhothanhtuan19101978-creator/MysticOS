export const DEFAULT_DEVICE_CLOCK_SKEW_SECONDS = 300;

export function isDeviceTimestampWithinSkew(
  timestampUnixSeconds: number,
  nowUnixSeconds: number,
  maxSkewSeconds = DEFAULT_DEVICE_CLOCK_SKEW_SECONDS,
): boolean {
  if (
    !Number.isSafeInteger(timestampUnixSeconds) ||
    !Number.isSafeInteger(nowUnixSeconds) ||
    !Number.isSafeInteger(maxSkewSeconds) ||
    timestampUnixSeconds <= 0 ||
    nowUnixSeconds <= 0 ||
    maxSkewSeconds < 0
  ) {
    return false;
  }

  return Math.abs(nowUnixSeconds - timestampUnixSeconds) <= maxSkewSeconds;
}

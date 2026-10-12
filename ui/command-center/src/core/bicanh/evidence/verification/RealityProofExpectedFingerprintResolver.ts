export interface RealityProofExpectedFingerprintResolver {
  resolve(): string | null;
}

export class EnvironmentRealityProofExpectedFingerprintResolver
  implements RealityProofExpectedFingerprintResolver
{
  resolve(): string | null {
    const fingerprint =
      process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT
        ?.trim();

    return fingerprint && /^[a-f0-9]{64}$/i.test(fingerprint)
      ? fingerprint.toLowerCase()
      : null;
  }
}
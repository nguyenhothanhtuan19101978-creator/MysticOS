export const FOUNDER_STEP_UP_PURPOSE = "ZALO_ACCOUNT_LINK" as const;
export const FOUNDER_STEP_UP_ISSUER = "mysticos-founder-auth" as const;
export const FOUNDER_STEP_UP_AUDIENCE = "mysticos-zalo-auth" as const;

export const FOUNDER_STEP_UP_MAX_LIFETIME_MS = 5 * 60 * 1000;
export const FOUNDER_STEP_UP_MAX_CLOCK_SKEW_MS = 60 * 1000;

/** Exact server-to-server assertion schema shared by issuer and verifier. */
export interface FounderStepUpAssertion {
  readonly issuer: typeof FOUNDER_STEP_UP_ISSUER;
  readonly audience: typeof FOUNDER_STEP_UP_AUDIENCE;
  readonly purpose: typeof FOUNDER_STEP_UP_PURPOSE;
  readonly identityId: string;
  readonly identityType: "FOUNDER";
  readonly identityVerified: true;
  readonly zaloSessionDigest: string;
  readonly issuedAt: number;
  readonly expiresAt: number;
  readonly nonce: string;
}

/** Trusted server-side resolver; browser claims are never accepted as identity evidence. */
export interface FounderStepUpIdentityResolver {
  resolve(identityId: string): Promise<{
    readonly id: string;
    readonly type: string;
    readonly verified: boolean;
    readonly active: boolean;
  } | null>;
}

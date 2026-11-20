import type { AuthenticationResult } from "./AuthenticationTypes";

export interface FounderAuthenticationAssertion
    extends AuthenticationResult {
    authenticated: true;
    identityId: string;
    provider: "ZALO" | "SECONDARY" | "RECOVERY";
    authenticatedAt: number;
}

export interface FounderAuthenticationSource {
    authenticate(
        secret?: string,
        deviceFingerprint?: string,
    ): Promise<FounderAuthenticationAssertion | null>;
}

import type { AuthenticationResult } from "./AuthenticationTypes";

export interface FounderAuthenticationAssertion
    extends AuthenticationResult {
    authenticated: true;
    identityId: string;
    provider: "SECONDARY" | "RECOVERY";
    authenticatedAt: number;
}

export interface FounderAuthenticationSource {
    authenticate(): Promise<FounderAuthenticationAssertion | null>;
}

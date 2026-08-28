export type AuthenticationProviderId =
    | "ZALO"
    | "SECONDARY"
    | "RECOVERY";

export interface AuthenticationRequest {

    credential: string;

}

export interface AuthenticationResult {

    authenticated: boolean;

    provider: AuthenticationProviderId;

    identityId: string | null;

    reason: string;

    authenticatedAt: number | null;

}

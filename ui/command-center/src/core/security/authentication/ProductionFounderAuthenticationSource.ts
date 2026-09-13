import type {
    FounderAuthenticationAssertion,
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";

export interface FounderAuthenticationAuthority {
    authenticate(
        secret: string,
        deviceFingerprint: string,
    ): Promise<FounderAuthenticationAssertion | null>;
}

export class ProductionFounderAuthenticationSource
    implements FounderAuthenticationSource
{
    private readonly authority: FounderAuthenticationAuthority | null;

    constructor(
        authority: FounderAuthenticationAuthority | null = null,
    ) {
        this.authority = authority;
    }

    async authenticate(
        secret?: string,
        deviceFingerprint?: string,
    ): Promise<FounderAuthenticationAssertion | null> {
        if (
            !this.authority ||
            !secret ||
            !deviceFingerprint
        ) {
            return null;
        }

        const assertion = await this.authority.authenticate(
            secret,
            deviceFingerprint,
        );

        if (!assertion?.authenticated) {
            return null;
        }

        if (!assertion.identityId || !assertion.authenticatedAt) {
            return null;
        }

        return assertion;
    }
}
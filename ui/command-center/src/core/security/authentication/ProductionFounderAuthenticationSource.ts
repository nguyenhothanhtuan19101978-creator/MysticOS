import type {
    FounderAuthenticationAssertion,
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";

export interface FounderAuthenticationAuthority {
    authenticate(): Promise<FounderAuthenticationAssertion | null>;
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

    async authenticate(): Promise<FounderAuthenticationAssertion | null> {
        if (!this.authority) {
            return null;
        }

        const assertion = await this.authority.authenticate();

        if (!assertion) {
            return null;
        }

        if (!assertion.authenticated) {
            return null;
        }

        if (!assertion.identityId) {
            return null;
        }

        if (!assertion.authenticatedAt) {
            return null;
        }

        return assertion;
    }
}

import type {
    FounderAuthenticationAssertion,
} from "./FounderAuthenticationSource";
import type {
    FounderCredentialSource,
} from "./FounderCredentialSource";

export class FounderCredentialAuthenticationAuthority {

    private readonly source: FounderCredentialSource;

constructor(source: FounderCredentialSource) {
    this.source = source;
}

    async authenticate(
        secret: string,
        deviceFingerprint: string,
    ): Promise<FounderAuthenticationAssertion | null> {

        const credential = await this.source.load();

        if (!credential) {
            return null;
        }

        if (
            !credential.founderId ||
            !credential.secretHash ||
            !credential.deviceFingerprint ||
            !credential.createdAt
        ) {
            return null;
        }

        if (
            this.hash(secret) !==
            credential.secretHash
        ) {
            return null;
        }

        if (
            deviceFingerprint !==
            credential.deviceFingerprint
        ) {
            return null;
        }

        return {
            authenticated: true,
            provider: "SECONDARY",
            identityId: credential.founderId,
            reason: "Credential-backed Founder authentication",
            authenticatedAt: Date.now(),
        };
    }

    private hash(value: string): string {

        let hash = 0;

        for (
            let i = 0;
            i < value.length;
            i++
        ) {
            hash =
                (hash << 5) -
                hash +
                value.charCodeAt(i);
        }

        return String(hash);
    }
}

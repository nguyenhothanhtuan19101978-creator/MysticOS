import type {
    FounderAuthenticationAssertion,
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";
import { founderIdentityBootstrap } from "../identity/FounderIdentityBootstrap";

export class LocalFounderAuthenticationSource
    implements FounderAuthenticationSource {

    async authenticate(): Promise<FounderAuthenticationAssertion | null> {
        const identity = founderIdentityBootstrap.bootstrap();

        if (!identity.verified) {
            return null;
        }

        return {
            authenticated: true,
            provider: "SECONDARY",
            identityId: identity.id,
            reason: "Local development founder authentication",
            authenticatedAt: Date.now(),
        };
    }
}
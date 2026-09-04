import type {
    FounderAuthenticationAssertion,
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";

export class DefaultDenyFounderAuthenticationSource
    implements FounderAuthenticationSource {

    async authenticate(): Promise<FounderAuthenticationAssertion | null> {
        return null;
    }
}

export const defaultDenyFounderAuthenticationSource =
    new DefaultDenyFounderAuthenticationSource();

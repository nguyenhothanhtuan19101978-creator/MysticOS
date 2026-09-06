import type {
    FounderCredential,
} from "../../governance/auth/FounderCredential";

export interface FounderCredentialSource {

    load(): Promise<FounderCredential | null>;

}

export class DefaultDenyFounderCredentialSource
    implements FounderCredentialSource {

    async load(): Promise<FounderCredential | null> {
        return null;
    }

}

export const defaultDenyFounderCredentialSource =
    new DefaultDenyFounderCredentialSource();
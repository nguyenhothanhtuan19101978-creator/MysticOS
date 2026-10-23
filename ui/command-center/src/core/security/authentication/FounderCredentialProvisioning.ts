import type {
    FounderCredential,
} from "../../governance/auth/FounderCredential";
import type {
    FounderCredentialSource,
} from "./FounderCredentialSource";

export class FounderCredentialProvisioning
    implements FounderCredentialSource {

    private credential: FounderCredential | null = null;

    async provision(credential: FounderCredential): Promise<void> {
        if (
            !credential.founderId ||
            !credential.secretHash ||
            !credential.deviceFingerprint ||
            !credential.createdAt
        ) {
            throw new Error("Invalid founder credential");
        }

        this.credential = {
            ...credential,
        };
    }

    async load(): Promise<FounderCredential | null> {
        if (!this.credential) {
            return null;
        }

        return {
            ...this.credential,
        };
    }
}
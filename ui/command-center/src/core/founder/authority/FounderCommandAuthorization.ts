import type { FounderCommand } from "./FounderCommand";
import type { FounderIdentity } from "./FounderIdentity";
import type { FounderPermission } from "./FounderPermission";
import { AuthorityGuard } from "./AuthorityGuard";

export interface AuthorizationResult {
    approved: boolean;
    reason: string;
}

export class FounderCommandAuthorization {

    static authorize(
        command: FounderCommand,
        founder: FounderIdentity,
        permission: FounderPermission
    ): AuthorizationResult {

        const result =
            AuthorityGuard.verify(
                founder,
                permission
            );

        if (!result.allowed) {
            return {
                approved: false,
                reason: result.reason
            };
        }

        if (command.issuedBy !== founder.id) {
            return {
                approved: false,
                reason: "Command issuer mismatch"
            };
        }

        return {
            approved: true,
            reason: "Founder command authorized"
        };
    }
}

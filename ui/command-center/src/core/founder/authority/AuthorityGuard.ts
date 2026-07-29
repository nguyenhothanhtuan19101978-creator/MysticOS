import type { FounderIdentity } from "./FounderIdentity";
import type { FounderPermission } from "./FounderPermission";

export interface AuthorityCheckResult {
    allowed: boolean;
    reason: string;
}

export class AuthorityGuard {

    static verify(
        founder: FounderIdentity,
        permission: FounderPermission
    ): AuthorityCheckResult {

        if (!founder.verified) {
            return {
                allowed: false,
                reason: "Founder identity not verified"
            };
        }

        if (!permission.level) {
            return {
                allowed: false,
                reason: "Permission level missing"
            };
        }

        return {
            allowed: true,
            reason: "Founder authority verified"
        };
    }
}

import type { SecurityContext } from "../security/context/SecurityContextTypes";
import { bootstrapFounderSecurityContext } from "../security/context/SecurityContextBootstrap";
import { securityContextManager } from "../security/context/SecurityContextManager";

class SecurityGuard {

    status = "ACTIVE";

    authenticate(
        context: SecurityContext | null =
            securityContextManager.getContext(),
    ): boolean {

        if (!context) {
            return false;
        }

        if (context.status !== "VALID") {
            return false;
        }

        if (context.authentication.status !== "AUTHENTICATED") {
            return false;
        }

        if (context.session.status !== "ACTIVE") {
            return false;
        }

        if (!context.identity) {
            return false;
        }

        if (!context.identity.verified) {
            return false;
        }

        return true;
    }

    bootstrap(): SecurityContext {
        return bootstrapFounderSecurityContext().context;
    }
}

export const securityGuard =
    new SecurityGuard();

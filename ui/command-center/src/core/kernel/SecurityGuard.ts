import type {
  SecurityContext,
} from "../security/context/SecurityContextTypes";

import { securityContextManager } from "../security/context/SecurityContextManager";

class SecurityGuard {
  status = "ACTIVE";

  authenticate(context: SecurityContext | null = securityContextManager.getContext()): boolean {
    return (
      this.status === "ACTIVE" &&
      context !== null &&
      context.status === "VALID" &&
      context.authentication.status === "AUTHENTICATED" &&
      context.session.status === "ACTIVE"
    );
  }
}

export const securityGuard = new SecurityGuard();